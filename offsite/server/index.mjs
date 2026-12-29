import { publicRoutes, canonicalHref } from '../shared/site-routes.mjs'
import { indexNowConfig } from '../shared/indexnow-config.mjs'
import { startIndexNowNotifications } from './indexnow.mjs'
import { servicePages, servicePath } from '../shared/public-content.mjs'
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { createApi } from './api.mjs'
import { projectRoot } from './store.mjs'
import { constants as zlibConstants, createBrotliCompress, createGzip } from 'node:zlib'
import { pipeline } from 'node:stream'

export function createWebsiteServer(options = {}) {
  const api = createApi(options)
  const assets = resolve(projectRoot, 'dist')
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.xml': 'application/xml; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8'
  }
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    if (req.url.startsWith('/api/') || req.url.startsWith('/data/')) return api.handler(req, res)
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405)
      res.end()
      return
    }
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    } catch {
      res.writeHead(400)
      res.end()
      return
    }
    // IndexNow ownership proof is independent of page/language canonicalization.
    if (pathname === `/${indexNowConfig.key}.txt`) {
      const body = indexNowConfig.key + '\n'
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Length': Buffer.byteLength(body) })
      res.end(req.method === 'HEAD' ? undefined : body)
      return
    }
    if (pathname.startsWith('/data/')) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    const requestUrl = new URL(req.url, 'http://localhost')
    const canonical = canonicalHref(pathname + requestUrl.search)
    if (canonical !== requestUrl.pathname + requestUrl.search) {
      res.writeHead(301, { Location: canonical }); res.end(); return
    }
    const route = publicRoutes().find(route => route.path === pathname)
    const english = requestUrl.searchParams.get('lang') === 'en'
    const service = servicePages.find(page => servicePath(page) === pathname)
    if (pathname.endsWith('.html') || pathname.startsWith('/.vite/') || pathname === '/public-routes.json') {
      res.writeHead(404, { 'X-Robots-Tag': 'noindex' }); res.end('Not found'); return
    }
    let file = route ? resolve(assets, route.file.replace(/\.html$/, english ? '.en.html' : '.html'))
      : ['/admin', '/admin/'].includes(pathname) ? resolve(assets, 'index.html') : resolve(assets, `.${pathname}`)
    const webp = file.replace(/\.(jpe?g|png)$/i, '.webp')
    const negotiatedWebp = webp !== file && req.headers.accept?.includes('image/webp') && existsSync(webp)
    if (negotiatedWebp) file = webp
    if (!file.startsWith(assets + sep) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' })
      res.end('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>页面未找到｜荧耀站外</title><main><h1>页面未找到</h1><p>该网址不存在。</p><a href="/">返回荧耀站外首页</a></main></html>')
      return
    }
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
    res.setHeader(
      'Cache-Control',
      /\/assets\/[^/]+-[a-zA-Z0-9_-]{8,}\.(js|css)$/.test(file)
        ? 'public, max-age=31536000, immutable'
        : /\.(webp|jpe?g|png|svg)$/.test(file) ? 'public, max-age=86400' : 'no-cache'
    )
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
    )
    if (pathname.startsWith('/admin')) res.setHeader('X-Robots-Tag', 'noindex, nofollow')
    const accepted = new Map((req.headers['accept-encoding'] || '').split(',').map(value => {
      const [coding, ...params] = value.trim().split(';')
      const q = params.find(part => part.trim().startsWith('q='))
      return [coding, q ? Number(q.trim().slice(2)) : 1]
    }))
    const compressible = ['.html', '.js', '.css', '.json', '.svg', '.xml', '.txt', '.md'].includes(extname(file))
    const brQuality = accepted.get('br') ?? 0, gzipQuality = accepted.get('gzip') ?? 0
    const encoding = compressible && brQuality > 0 && brQuality >= gzipQuality ? 'br' : compressible && gzipQuality > 0 ? 'gzip' : null
    res.setHeader('Vary', /\.(webp|jpe?g|png)$/.test(file) ? 'Accept, Accept-Encoding' : 'Accept-Encoding')
    if (encoding) res.setHeader('Content-Encoding', encoding)
    if (req.method === 'HEAD') res.end()
    else {
      const streams = [createReadStream(file), ...(encoding === 'br' ? [createBrotliCompress({ params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } })] : encoding === 'gzip' ? [createGzip()] : []), res]
      pipeline(...streams, (error) => {
        if (error && !res.destroyed) res.destroy()
      })
    }
  })
  server.on('close', () => api.close())
  return { server, api }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  if (!existsSync(resolve(projectRoot, 'dist/index.html'))) throw new Error('请先运行 npm run build')
  const { server } = createWebsiteServer()
  const port = Number(process.env.PORT || 4173),
    host = process.env.HOST || '127.0.0.1'
  server.listen(port, host, () => {
    console.log(`荧耀站外: http://${host}:${port}\n管理后台: http://${host}:${port}/admin`)
    const stopIndexNow = startIndexNowNotifications({
      assets: resolve(projectRoot, 'dist'),
      publicDbPath: process.env.PUBLIC_CONTENT_DB_PATH || process.env.PRICING_DB_PATH
    })
    server.once('close', stopIndexNow)
  })
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close(() => process.exit(0)))
}
