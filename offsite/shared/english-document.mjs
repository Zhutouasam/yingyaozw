import { servicePages, servicePath, company } from './public-content.mjs'
import { publicSections, escapeHtml } from './public-document.mjs'
import { t, languageHref, switchLanguageHref } from './language.mjs'
import { buyerQaEnglish } from './translations/buyer-qa-en.mjs'

const en = value => escapeHtml(t(value, 'en'))
const link = path => escapeHtml(languageHref(path, 'en'))

function englishHeader(path) {
  return `<header><a class="public-brand" href="${link('/')}">YINGYAO OFFSITE</a>
<nav aria-label="Site navigation"><a href="${link('/#services')}">Services</a>
<a href="${link('/quote')}">Pricing</a><a href="${link('/buyer-qa/')}">Buyer FAQ</a>
<a href="${link('/#cooperation')}">Contact</a></nav>
<nav class="language-switch" aria-label="Language / 语言"><a lang="zh-CN" href="${escapeHtml(switchLanguageHref(path, 'zh'))}">中文</a>
<a lang="en" aria-current="true" href="${escapeHtml(switchLanguageHref(path, 'en'))}">EN</a></nav></header>`
}

export function englishPublicBody(page, path = '/quote') {
  const title = page?.title || '跨境电商推广渠道与报价说明'
  const intro = page?.description || '按目标市场和产品品类比较推广渠道、合作条件与参考报价。最终费用及排期以执行前确认为准。'
  return `<div class="public-page">${englishHeader(path)}<main>
<nav aria-label="Breadcrumb"><a href="${link('/')}">Home</a> / ${en(title)}</nav>
<h1>${en(title)}</h1><p class="public-intro">${en(intro)}</p>
<p>Yingyao Offsite is operated by ${en(company)}.</p>
${publicSections(page).map(([heading, text]) => `<section><h2>${en(heading)}</h2><p>${en(text)}</p></section>`).join('\n')}
<section><h2>Buyer FAQ</h2><a href="${link('/buyer-qa/' + (page ? '#' + page.slug : ''))}">Read questions on selection, pricing and delivery</a></section>
<section><h2>Related services</h2><ul>${servicePages.map(item => `<li><a href="${link(servicePath(item))}">${en(item.title)}</a></li>`).join('')}</ul></section>
<section><h2>Discuss your product</h2><p>Share your product link, target market, budget and timing to discuss a suitable plan.</p>
<a class="public-action" href="${link(page ? '/quote?category=' + page.category : '/#cooperation')}">${page ? 'Explore channels and pricing' : 'Discuss your campaign'}</a></section>
</main><footer>${en(company)} · YINGYAO OFFSITE<p>Prices, availability and terms require confirmation before execution.</p></footer></div>`
}

export function englishBuyerEntries(entries) {
  return entries.map((entry, index) => ({ ...entry,
    question: buyerQaEnglish[index][0], answer: buyerQaEnglish[index][1] }))
}

export function englishBuyerBody(entries) {
  return `<div class="public-page">${englishHeader('/buyer-qa/')}<main>
<nav aria-label="Breadcrumb"><a href="${link('/')}">Home</a> / Buyer FAQ</nav>
<h1>Offsite Promotion: Buyer FAQ</h1><p class="public-intro">24 questions on channel selection, pricing, preparation and delivery.</p>
<p>Yingyao Offsite is operated by ${en(company)}.</p>
<nav aria-label="FAQ categories"><ul>${servicePages.map(page => `<li><a href="#${page.slug}">${en(page.title)}</a></li>`).join('')}</ul></nav>
${servicePages.map(page => `<section id="${page.slug}"><h2>${en(page.title)}</h2>
<p><a href="${link(servicePath(page))}">Service details and requirements</a></p>
${entries.filter(entry => entry.slug === page.slug).map(entry => `<article id="${entry.id}"><h3>${escapeHtml(entry.question)}</h3><p>${escapeHtml(entry.answer)}</p></article>`).join('')}</section>`).join('')}
<section><h2>Discuss your requirements</h2><p>Confirm costs, channels and timing before execution.</p>
<a class="public-action" href="${link('/#cooperation')}">Contact us</a></section>
</main><footer>${en(company)} · YINGYAO OFFSITE</footer></div>`
}

export function languageAlternates(html, origin, path) {
  return html.replace('</head>', `<link rel="alternate" hreflang="zh-CN" href="${escapeHtml(origin + path)}">
<link rel="alternate" hreflang="en" href="${escapeHtml(origin + languageHref(path, 'en'))}">
<link rel="alternate" hreflang="x-default" href="${escapeHtml(origin + path)}">\n</head>`)
}

export function englishDocument(html, { origin, path, title, description, entries = [] }) {
  const entryCopy = new Map(entries.flatMap((entry, index) => [
    [entry.question, buyerQaEnglish[index][0]], [entry.answer, buyerQaEnglish[index][1]]]))
  const translate = value => {
    if (Array.isArray(value)) return value.map(translate)
    if (value && typeof value === 'object') return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, key === 'inLanguage' ? 'en'
        : key === 'name' && value['@type'] === 'WebPage' ? title : translate(item)]))
    if (typeof value !== 'string') return value
    if (value.startsWith(origin)) return origin + languageHref(value.slice(origin.length), 'en')
    return entryCopy.get(value) || t(value, 'en')
  }
  return html.replace('lang="zh-CN"', 'lang="en"')
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta (?:name|property)="(?:description|og:description)" content=")[^"]*/g, '$1' + escapeHtml(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + escapeHtml(title))
    .replace('content="zh_CN"', 'content="en_US"')
    .replace('property="og:site_name" content="荧耀站外"', 'property="og:site_name" content="Yingyao Offsite"')
    .replace(/(<(?:link rel="canonical" href|meta property="og:url" content)=")[^"]*/g, '$1' + escapeHtml(origin + languageHref(path, 'en')))
    .replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, json) =>
      '<script type="application/ld+json">' + JSON.stringify(translate(JSON.parse(json))).replaceAll('<', '\\u003c') + '</script>')
}
