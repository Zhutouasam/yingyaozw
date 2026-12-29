import { createHash } from 'node:crypto'
import { watch } from 'node:fs'
import { appendFile, mkdir, open, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { indexNowConfig as config } from '../shared/indexnow-config.mjs'

const defaultStateDir = () => process.env.INDEXNOW_STATE_DIR || resolve(import.meta.dirname, 'data/indexnow')
const digest = value => createHash('sha256').update(value).digest('hex')
const decodeXml = value => value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity) => {
  if (entity.startsWith('#')) return String.fromCodePoint(entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)))
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[entity.toLowerCase()]
})

// Read URLs from the published sitemap, never from old aliases or backend routes.
export function sitemapUrls(xml) {
  if (!/<urlset\b/.test(xml) || /<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Expected a plain sitemap urlset')
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(match => decodeXml(match[1]))
  if (!urls.length || urls.length > 10000 || new Set(urls).size !== urls.length) throw new Error('Invalid sitemap URL count or duplicate URLs')
  for (const value of urls) {
    const url = new URL(value)
    if (url.origin !== config.origin || url.username || url.password || url.hash || value !== url.href ||
      !/^\/(?:[a-z0-9-]+\/)*$/.test(url.pathname) ||
      /\/(?:admin[^/]*|api|data)(?:\/|$)/i.test(url.pathname) ||
      !['', '?lang=en'].includes(url.search)) throw new Error('Refusing non-public or non-canonical sitemap URL: ' + value)
  }
  return urls
}

async function mapLimit(values, limit, fn) {
  const results = new Array(values.length)
  let next = 0
  await Promise.all(Array.from({ length: Math.min(limit, values.length) }, async () => {
    while (next < values.length) { const index = next++; results[index] = await fn(values[index]) }
  }))
  return results
}

async function readJson(file, fallback) {
  try { return JSON.parse(await readFile(file, 'utf8')) } catch (error) { if (error.code === 'ENOENT') return fallback; throw error }
}

async function atomicJson(file, value) {
  const temporary = `${file}.${process.pid}.tmp`
  await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 })
  await rename(temporary, file)
}

async function acquireLock(stateDir) {
  const file = join(stateDir, 'submission.lock')
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const handle = await open(file, 'wx', 0o600)
      await handle.writeFile(JSON.stringify({ pid: process.pid }))
      await handle.close()
      return async () => { await rm(file, { force: true }) }
    } catch (error) {
      if (error.code !== 'EEXIST') throw error
      // Recover an interrupted submission; a live owner always keeps its lock.
      const owner = await readJson(file, null)
      if (Number.isInteger(owner?.pid) && owner.pid > 0) {
        try { process.kill(owner.pid, 0); return null } catch (failure) { if (failure.code !== 'ESRCH') return null }
      } else if (Date.now() - (await stat(file)).mtimeMs < 600000) return null
      await rm(file, { force: true })
    }
  }
  return null
}

export async function submitIndexNow({ stateDir = defaultStateDir(), fetchImpl = fetch, logger = console.log, reason = 'manual', dryRun = false } = {}) {
  let release
  const emit = async (event, details = {}) => {
    const record = { time: new Date().toISOString(), event, reason, ...details }
    logger('[IndexNow] ' + JSON.stringify(record))
    await appendFile(join(stateDir, 'events.jsonl'), JSON.stringify(record) + '\n', { mode: 0o600 })
    return record
  }
  const getText = async url => {
    const response = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Yingyao-IndexNow/1.0' } })
    if (response.status !== 200) throw new Error(`GET ${url}: HTTP ${response.status}`)
    return response.text()
  }
  try {
    await mkdir(stateDir, { recursive: true, mode: 0o700 })
    release = await acquireLock(stateDir)
    if (!release) { await emit('skipped', { cause: 'in-flight' }); return { ok: true, skipped: 'in-flight' } }
    const urlList = sitemapUrls(await getText(config.origin + '/sitemap.xml'))
    // Compare what visitors can actually see, including live public catalog/home data.
    // Ignore sitemap lastmod-only edits; rebuilding or restarting alone must not resubmit.
    const publicInputs = [...urlList, config.origin + '/api/catalog', config.origin + '/api/home']
    const documents = await mapLimit(publicInputs, 4, async url => [url, digest(await getText(url))])
    const fingerprint = digest(JSON.stringify({ key: config.key, documents }))
    const payload = { host: config.host, key: config.key, keyLocation: config.keyLocation, urlList }
    const previous = await readJson(join(stateDir, 'last-success.json'), null)
    if (previous?.fingerprint === fingerprint) {
      await emit('skipped', { cause: 'unchanged', count: urlList.length, fingerprint })
      return { ok: true, skipped: 'unchanged', urlList, fingerprint }
    }
    const keyBody = await getText(config.keyLocation)
    if (keyBody !== config.key && keyBody !== config.key + '\n') throw new Error('Ownership key file content does not match')
    if (dryRun) { await emit('dry-run', { count: urlList.length, fingerprint, payload }); return { ok: true, dryRun: true, payload, fingerprint } }
    const startedAt = new Date().toISOString()
    await atomicJson(join(stateDir, 'last-request.json'), { startedAt, reason, endpoint: config.endpoint, fingerprint, payload })
    const response = await fetchImpl(config.endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'User-Agent': 'Yingyao-IndexNow/1.0' },
      body: JSON.stringify(payload)
    })
    const responseBody = (await response.text()).slice(0, 8192)
    const result = { startedAt, finishedAt: new Date().toISOString(), reason, endpoint: config.endpoint, status: response.status, responseBody, fingerprint, payload }
    await atomicJson(join(stateDir, 'last-response.json'), result)
    await appendFile(join(stateDir, 'submissions.jsonl'), JSON.stringify(result) + '\n', { mode: 0o600 })
    if (![200, 202].includes(response.status)) throw new Error(`IndexNow POST: HTTP ${response.status}; ${responseBody}`)
    await atomicJson(join(stateDir, 'last-success.json'), { acceptedAt: result.finishedAt, status: response.status, fingerprint, urlList })
    await emit('accepted', { status: response.status, count: urlList.length, fingerprint })
    return { ok: true, ...result }
  } catch (error) {
    try { await emit('failed', { error: error.message }) } catch { logger('[IndexNow] failed: ' + error.message) }
    return { ok: false, error: error.message }
  } finally {
    if (release) { try { await release() } catch (error) { logger('[IndexNow] lock cleanup failed: ' + error.message) } }
  }
}

// Event driven only: successful listen/deploy, dist changes, and the PUBLIC database.
// No polling, cron job, heartbeat submission, or reaction to private admin/session writes.
export function startIndexNowNotifications({ assets, publicDbPath, enabled = process.env.INDEXNOW_ENABLED === 'true', debounceMs = 3000, submit = submitIndexNow, logger = console.log } = {}) {
  if (!enabled) return () => {}
  const watchers = []
  let timer, running = false, dirty = false, stopped = false, pendingReason = 'deployment'
  const schedule = reason => {
    if (stopped) return
    dirty = true; pendingReason = reason
    if (running) return
    clearTimeout(timer)
    timer = setTimeout(async () => {
      running = true; dirty = false
      try {
        const result = await submit({ reason: pendingReason })
        if (result?.skipped === 'in-flight') dirty = true
      } catch (error) { logger('[IndexNow] background failure: ' + error.message) }
      finally { running = false; if (dirty && !stopped) schedule(pendingReason) }
    }, debounceMs)
    timer.unref?.()
  }
  const observe = (path, options, onChange) => {
    try {
      const watcher = watch(path, options, onChange)
      watcher.on('error', error => logger('[IndexNow] watcher failure: ' + error.message))
      watcher.unref()
      watchers.push(watcher)
    } catch (error) { logger('[IndexNow] cannot watch public content: ' + error.message) }
  }
  if (assets) observe(assets, { recursive: true }, () => schedule('public-files-updated'))
  if (publicDbPath && publicDbPath !== ':memory:') {
    const file = basename(publicDbPath)
    observe(dirname(resolve(publicDbPath)), {}, (_type, filename) => {
      if (filename && [file, file + '-wal'].includes(String(filename))) schedule('public-content-updated')
    })
  }
  schedule('deployment')
  return () => { stopped = true; clearTimeout(timer); for (const watcher of watchers) watcher.close() }
}
