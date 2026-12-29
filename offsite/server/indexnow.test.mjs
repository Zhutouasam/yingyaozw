import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { setTimeout as delay } from 'node:timers/promises'
import { sitemapUrls, startIndexNowNotifications, submitIndexNow } from './indexnow.mjs'
import { indexNowConfig as config } from '../shared/indexnow-config.mjs'
import { createWebsiteServer } from './index.mjs'

const paths = ['/', '/quote/', '/creators/', '/buyer-qa/', '/services/amazon-offsite/', '/services/facebook-groups/', '/services/influencer-video/', '/services/pr-media/']
const urls = paths.flatMap(path => [config.origin + path, config.origin + path + '?lang=en'])
const xml = list => '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + list.map(url => `<url><loc>${url.replaceAll('&', '&amp;')}</loc><lastmod>2026-12-28</lastmod></url>`).join('') + '</urlset>'
async function temporary(t) {
  const path = await mkdtemp(join(tmpdir(), 'yingyao-indexnow-'))
  t.after(() => rm(path, { recursive: true, force: true }))
  return path
}
function harness(overrides = {}) {
  const state = { posts: [], content: 'original public content', status: 202, logs: [], ...overrides }
  state.logger = value => state.logs.push(value)
  state.fetchImpl = async (url, options = {}) => {
    if (options.method === 'POST') {
      state.posts.push({ url, options, payload: JSON.parse(options.body) })
      if (state.postGate) await state.postGate
      if (state.networkError) throw new Error('network offline')
      return new Response(state.status === 200 || state.status === 202 ? '' : 'test failure', { status: state.status })
    }
    assert.equal(options.redirect, 'error')
    if (url === config.origin + '/sitemap.xml') return new Response(state.sitemap || xml(urls))
    if (url === config.keyLocation) return new Response(state.keyBody ?? config.key + '\n', { status: state.keyStatus || 200 })
    if (state.badPage === url) return new Response('unavailable', { status: 503 })
    return new Response(url + '\n' + state.content)
  }
  return state
}
const waitFor = async predicate => {
  for (let i = 0; i < 150; i++) { if (predicate()) return; await delay(10) }
  assert.fail('Expected event did not arrive')
}

test('IndexNow preserves all 16 bilingual sitemap URLs exactly', () => {
  assert.deepEqual(sitemapUrls(xml(urls)), urls)
  for (const bad of ['https://other.example/', config.origin + '/api/catalog/', config.origin + '/admin1101/', config.origin + '/quote', config.origin + '/quote.html', config.origin + '/quote/?lang=zh', config.origin + '/quote/?lang=en&budget=5', config.origin + '/#fragment']) {
    assert.throws(() => sitemapUrls(xml([bad])))
  }
  assert.throws(() => sitemapUrls(xml([urls[0], urls[0]])))
  assert.throws(() => sitemapUrls('<sitemapindex/>'))
  assert.throws(() => sitemapUrls('<!DOCTYPE urlset><urlset/>'))
})

test('IndexNow accepts 202, persists evidence, skips unchanged events and submits a real content update', async t => {
  const stateDir = await temporary(t), h = harness()
  const result = await submitIndexNow({ stateDir, ...h, reason: 'deployment' })
  assert.equal(result.ok, true); assert.equal(result.status, 202)
  assert.equal(h.posts.length, 1)
  assert.equal(h.posts[0].url, 'https://api.indexnow.org/indexnow')
  assert.deepEqual(h.posts[0].payload, { host: config.host, key: config.key, keyLocation: config.keyLocation, urlList: urls })
  assert.match(h.posts[0].options.headers['Content-Type'], /application\/json/)
  assert.equal(JSON.parse(await readFile(join(stateDir, 'last-response.json'), 'utf8')).status, 202)
  assert.equal((await submitIndexNow({ stateDir, ...h })).skipped, 'unchanged')
  assert.equal(h.posts.length, 1)
  h.content = 'actually updated public content'
  assert.equal((await submitIndexNow({ stateDir, ...h })).ok, true)
  assert.equal(h.posts.length, 2)
})

test('IndexNow accepts 200; subsequent failures preserve the last successful fingerprint', async t => {
  const stateDir = await temporary(t), h = harness({ status: 200 })
  assert.equal((await submitIndexNow({ stateDir, ...h })).status, 200)
  const previous = await readFile(join(stateDir, 'last-success.json'), 'utf8')
  h.content = 'changed'; h.status = 429
  assert.equal((await submitIndexNow({ stateDir, ...h })).ok, false)
  assert.equal(await readFile(join(stateDir, 'last-success.json'), 'utf8'), previous)
  assert.ok(h.logs.some(log => log.includes('HTTP 429')))
})

test('IndexNow HTTP and network failures are logged and never thrown to deployment', async t => {
  for (const failure of [400, 403, 422, 429, 500, 'network']) {
    const stateDir = await temporary(t), h = harness({ status: failure === 'network' ? 202 : failure, networkError: failure === 'network' })
    const result = await submitIndexNow({ stateDir, ...h })
    assert.equal(result.ok, false)
    assert.ok(h.logs.some(log => log.includes('failed')))
    await assert.rejects(readFile(join(stateDir, 'last-success.json')), { code: 'ENOENT' })
    await assert.rejects(readFile(join(stateDir, 'submission.lock')), { code: 'ENOENT' })
  }
})

test('IndexNow refuses an invalid key file or an unavailable public page before POST', async t => {
  for (const overrides of [{ keyBody: 'wrong-key' }, { keyStatus: 404 }, { badPage: urls[3] }]) {
    const stateDir = await temporary(t), h = harness(overrides)
    assert.equal((await submitIndexNow({ stateDir, ...h })).ok, false)
    assert.equal(h.posts.length, 0)
  }
})

test('IndexNow dry run validates without POST or successful state', async t => {
  const stateDir = await temporary(t), h = harness()
  assert.equal((await submitIndexNow({ stateDir, ...h, dryRun: true })).dryRun, true)
  assert.equal(h.posts.length, 0)
  await assert.rejects(readFile(join(stateDir, 'last-success.json')), { code: 'ENOENT' })
})

test('IndexNow cross-process state lock prevents overlapping POST requests', async t => {
  const stateDir = await temporary(t)
  let releasePost
  const h = harness({ postGate: new Promise(resolve => { releasePost = resolve }) })
  const first = submitIndexNow({ stateDir, ...h })
  await waitFor(() => h.posts.length === 1)
  assert.equal((await submitIndexNow({ stateDir, ...h })).skipped, 'in-flight')
  releasePost()
  assert.equal((await first).ok, true)
  assert.equal(h.posts.length, 1)
})

test('IndexNow event hooks observe nested public files and only the public content database', async t => {
  const root = await temporary(t), assets = join(root, 'dist'), publicDbPath = join(root, 'public.sqlite')
  await mkdir(join(assets, 'services'), { recursive: true })
  await writeFile(publicDbPath, 'initial')
  const calls = []
  const stop = startIndexNowNotifications({ assets, publicDbPath, enabled: true, debounceMs: 20, submit: async value => { calls.push(value); return { ok: true } } })
  t.after(stop)
  await waitFor(() => calls.length === 1)
  assert.equal(calls[0].reason, 'deployment')
  await writeFile(join(root, 'private-admin.sqlite'), 'private change')
  await delay(70); assert.equal(calls.length, 1)
  await writeFile(publicDbPath, 'published content')
  await waitFor(() => calls.length === 2)
  assert.equal(calls[1].reason, 'public-content-updated')
  await writeFile(join(assets, 'services/page.html'), 'new public page')
  await waitFor(() => calls.length === 3)
  assert.equal(calls[2].reason, 'public-files-updated')
  stop()
  await writeFile(publicDbPath, 'after close')
  await delay(70); assert.equal(calls.length, 3)
})

test('IndexNow key route returns plain 200 for GET/HEAD regardless of language parameters', async t => {
  const { server } = createWebsiteServer({ dbPath: ':memory:', publicDbPath: '' })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const base = `http://127.0.0.1:${server.address().port}/${config.key}.txt`
  for (const suffix of ['', '?lang=en', '?lang=zh', '?lang=fr&from=test']) {
    const response = await fetch(base + suffix, { redirect: 'manual' })
    assert.equal(response.status, 200); assert.equal(response.headers.get('location'), null)
    assert.match(response.headers.get('content-type'), /^text\/plain/)
    assert.equal(await response.text(), config.key + '\n')
  }
  const head = await fetch(base, { method: 'HEAD', redirect: 'manual' })
  assert.equal(head.status, 200); assert.equal(await head.text(), '')
  assert.equal(await readFile(new URL(`../public/${config.key}.txt`, import.meta.url), 'utf8'), config.key + '\n')
})
