import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { homeTitle, homeDescription, servicePages, servicePath } from '../shared/public-content.mjs'
import { decorateDocument } from '../shared/public-document.mjs'
import { t } from '../shared/language.mjs'
import { englishPublicBody, englishBuyerBody, englishBuyerEntries, englishDocument, languageAlternates } from '../shared/english-document.mjs'
import { switchLanguageHref } from '../shared/language.mjs'
import { escapeHtml } from '../shared/public-document.mjs'

export async function buildEnglishPages(dist, origin, buyerQa) {
  const pages = [
    { file: 'home.html', path: '/', title: t(homeTitle, 'en'), description: t(homeDescription, 'en') },
    { file: 'quote.html', path: '/quote', title: 'Promotion Channels and Pricing | Yingyao Offsite',
      description: 'Compare global promotion channels, reference prices, requirements and delivery times.', body: englishPublicBody() },
    { file: 'buyer-qa/index.html', path: '/buyer-qa/', title: 'Offsite Promotion: Buyer FAQ | Yingyao Offsite',
      description: '24 questions on offsite channel selection, costs, preparation and delivery.', body: englishBuyerBody(englishBuyerEntries(buyerQa)), entries: buyerQa },
    ...servicePages.map(page => ({ file: `services/${page.slug}/index.html`, path: servicePath(page),
      title: `${t(page.title, 'en')} | Yingyao Offsite`, description: t(page.description, 'en'), body: englishPublicBody(page, servicePath(page)) }))
  ]
  for (const page of pages) await writeLanguagePair(dist, origin, page)
  console.log('English pages generated: homepage, pricing, four services and buyer FAQ')
}

async function writeLanguagePair(dist, origin, page) {
  const chineseFile = resolve(dist, page.file)
  const englishFile = chineseFile.replace(/\.html$/, '.en.html')
  const chinese = await readFile(chineseFile, 'utf8')
  const languageNav = `<nav class="language-switch" aria-label="Language / 语言"><a lang="zh-CN" aria-current="true" href="${escapeHtml(switchLanguageHref(page.path, 'zh'))}">中文</a><a lang="en" href="${escapeHtml(switchLanguageHref(page.path, 'en'))}">EN</a></nav>`
  const chineseBody = page.path === '/' ? chinese : chinese.replace('</header>', languageNav + '</header>')
    .replace('</head>', '<link rel="stylesheet" href="/language-switch.css">\n</head>')
  const preference = page.path === '/' || page.path === '/quote' ? ''
    : '<script src="/language-preference.js" defer></script>\n'
  await writeFile(chineseFile, languageAlternates(chineseBody.replace('</head>', preference + '</head>'), origin, page.path))
  let html
  if (page.path === '/') {
    html = decorateDocument(await readFile(englishFile, 'utf8'), {
      origin, path: '/', title: homeTitle, description: homeDescription })
  } else html = chinese.replace(/<div id="root">[\s\S]*<\/div>/, `<div id="root">${page.body}</div>`)
  html = englishDocument(html, { ...page, origin })
    .replace('</head>', '<link rel="stylesheet" href="/language-switch.css">\n' + preference + '</head>')
  await writeFile(englishFile, languageAlternates(html, origin, page.path))
}
