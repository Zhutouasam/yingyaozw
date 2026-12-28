import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { publicRoutes, canonicalHref } from '../shared/site-routes.mjs'
import { identity } from '../shared/site-identity.mjs'
import { servicePages, servicePath, quoteFaqs } from '../shared/public-content.mjs'
import { t } from '../shared/language.mjs'
import { escapeHtml } from '../shared/public-document.mjs'

export async function finalizePublic(root) {
  const origin = 'https://www.yingyaozw.com', dist = resolve(root, 'dist')
  let previous = {}
  try { previous = JSON.parse(await readFile(resolve(root, 'shared/page-history.json'), 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
  const history = {}, entries = [], now = new Date().toISOString()
  for (const route of publicRoutes()) for (const language of ['zh', 'en']) {
    const english = language === 'en', path = route.path + (english ? '?lang=en' : ''), url = origin + path
    const file = resolve(dist, route.file.replace(/\.html$/, english ? '.en.html' : '.html'))
    let html = await readFile(file, 'utf8')
    // Normalize generated links, without touching external URLs or fragment-only links.
    html = html.replace(/(href|content)="(https:\/\/www\.yingyaozw\.com)?(\/[^"<>]*)"/g, (all, attribute, host, value) => {
      const raw = value.replaceAll('&amp;', '&')
      return `${attribute}="${host || ''}${escapeHtml(canonicalHref(raw))}"`
    })
    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, text) => {
      const data = JSON.parse(text), graph = data['@graph'] || [data]
      const org = graph.find(node => node['@type'] === 'Organization')
      if (org) {
        org['@id'] = origin + '/#organization'; org.name = identity.company
        org.url = origin + '/'; org.logo = origin + identity.logoPath
        org.email = identity.email
        org.description = english ? identity.statementEn : identity.statement
        org.brand = { '@type': 'Brand', name: identity.brand, alternateName: 'YINGYAO OFFSITE' }
        org.contactPoint = { '@type': 'ContactPoint', contactType: english ? 'Business enquiries' : '合作咨询', url: origin + identity.contactPath, email: identity.email, availableLanguage: ['zh-CN', 'en'] }
      }
      const website = graph.find(node => node['@type'] === 'WebSite')
      if (website) { website['@id'] = origin + '/#website'; website.url = origin + '/'; website.publisher = { '@id': origin + '/#organization' } }
      for (const node of graph) {
        if (node['@type'] === 'Service') { node['@id'] = url + '#service'; node.url = url; node.provider = { '@id': origin + '/#organization' } }
        if (node['@type'] === 'WebPage') { node['@id'] = url + '#webpage'; node.url = url; node.isPartOf = { '@id': origin + '/#website' }; node.about = { '@id': route.path.startsWith('/services/') ? url + '#service' : origin + '/#organization' } }
      }
      const label = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '') || (english ? 'Home' : '首页')
      const crumbs = [{ '@type': 'ListItem', position: 1, name: english ? 'Home' : '首页', item: origin + (english ? '/?lang=en' : '/') }]
      if (route.path !== '/') crumbs.push({ '@type': 'ListItem', position: 2, name: label, item: url })
      if (route.path === '/quote/') {
        const question = t(quoteFaqs[0][0], language)
        const answer = t(quoteFaqs[0][1], language)
        graph.push({ '@type': 'FAQPage', '@id': url + '#faq', mainEntity: [{ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } }] })
      }
      const breadcrumb = { '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: crumbs }
      const oldIndex = graph.findIndex(node => node['@type'] === 'BreadcrumbList')
      if (oldIndex >= 0) graph[oldIndex] = breadcrumb; else graph.push(breadcrumb)
      return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + '</script>'
    })
    if (!html.includes('site-entity-footer')) {
      const href = path => canonicalHref(path + (english ? (path.includes('?') ? '&' : '?') + 'lang=en' : ''))
      const statement = english ? identity.statementEn : identity.statement
      const links = servicePages.map(page => `<a href="${escapeHtml(href(servicePath(page)))}">${escapeHtml(t(page.title, language))}</a>`)
      links.push(...[['/quote/',english ? 'Pricing' : '渠道报价'],['/creators/',english ? 'Creators' : '红人资源库'],['/buyer-qa/',english ? 'Buyer FAQ' : '买家问答']].map(([path,label]) => `<a href="${escapeHtml(href(path))}">${label}</a>`))
      const contact = english ? '/?lang=en#cooperation' : identity.contactPath
      html = html.replace('</footer>', `<div class="site-entity-footer"><p>${statement}</p><nav aria-label="${english ? 'Core pages' : '核心页面'}">${links.join(' · ')}</nav><p><a href="mailto:${identity.email}">${identity.email}</a> · WeChat: ${identity.wechat}</p>${english ? `<p lang="zh-CN">${identity.company} · ${identity.brand}</p>` : ''}<p><a href="${contact}">${english ? 'Contact: business enquiries via WeChat' : '联系方式：微信合作咨询'}</a></p></div></footer>`)
    }
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || ''
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || ''
    html = html.replace(/<meta name="twitter:(?:title|description|image)"[^>]*>\s*/g, '')
    html = html.replace('</head>', `<meta name="twitter:title" content="${title}">\n<meta name="twitter:description" content="${description}">\n<meta name="twitter:image" content="${origin}${identity.logoPath}">\n</head>`)
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)
    if (canonical?.[1] !== url || /<meta[^>]+(?:noindex|none)/i.test(html)) throw new Error('Unindexable sitemap entry: ' + url)
    await writeFile(file, html)
    // Exclude build-only asset hashes and executable scripts from meaningful content history.
    const meaningful = html.replace(/<script(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, '')
      .replace(/<link[^>]+(?:modulepreload|stylesheet)[^>]*>/g, '').replace(/-[A-Za-z0-9_-]{8,}(?=\.(?:js|css))/g, '-HASH')
    const digest = createHash('sha256').update(meaningful).digest('hex')
    const lastmod = previous[path]?.digest === digest ? previous[path].lastmod : now
    history[path] = { digest, lastmod }; entries.push(`  <url><loc>${escapeHtml(url)}</loc><lastmod>${lastmod}</lastmod></url>`)
  }
  await writeFile(resolve(root, 'shared/page-history.json'), JSON.stringify(history, null, 2) + '\n')
  await writeFile(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`)
  let llms = await readFile(resolve(dist, 'llms.txt'), 'utf8')
  llms = llms.replace(/(https:\/\/www\.yingyaozw\.com)(\/[^)\s]*)/g, (_, host, path) => host + canonicalHref(path))
  llms += `\n## 品牌实体与联系方式\n\n公司全称：${identity.company}\n品牌：${identity.brand}（YINGYAO OFFSITE）\n统一介绍：${identity.statement}\n官网：${origin}/\n业务范围：全电商平台站外推广；具体服务、目标市场、交付及排期以对应页面和双方确认为准。\n红人资源库：${origin}/creators/\n公开邮箱：${identity.email}\n微信：${identity.wechat}\n合作咨询与微信二维码：${origin}/#cooperation 。\n英文版：核心页面在规范路径后添加 ?lang=en 。\n`
  await writeFile(resolve(dist, 'llms.txt'), llms)
  // Internal build artifacts are not public alternative URLs.
  await writeFile(resolve(dist, 'public-routes.json'), JSON.stringify(publicRoutes(), null, 2))
}
