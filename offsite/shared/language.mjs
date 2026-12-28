import { canonicalHref } from './site-routes.mjs'
import { siteEnglish } from './translations/site-en.mjs'
import { english } from './translations/en.mjs'

let serverLanguage = 'zh'
export const normalizeLanguage = value => value === 'en' ? 'en' : 'zh'
export function getLanguage() {
  return typeof window === 'undefined' ? serverLanguage
    : normalizeLanguage(new URLSearchParams(window.location.search).get('lang'))
}
export function setRenderLanguage(value) { serverLanguage = normalizeLanguage(value) }

export function format(pattern, values, language = getLanguage()) {
  return t(pattern, language).replace(/\{\{(\d+)\}\}/g, (_, index) => String(t(values[index], language)))
}

// 只翻译已维护的文案；渠道原名、报价、客户原始内容保持原值。
export function t(value, language = getLanguage()) {
  if (language !== 'en' || typeof value !== 'string') return value
  const key = value.trim().replace(/\s+/g, ' ')
  const translated = siteEnglish[key] || (Object.hasOwn(english, key) ? english[key] : undefined)
  if (!translated) return value
  return value.replace(value.trim(), translated)
}

export function languageHref(href, language = getLanguage()) {
  if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') ||
      href.startsWith('/api/') || href.startsWith('/assets/')) return href
  const url = new URL(href, 'https://www.yingyaozw.com')
  if (normalizeLanguage(language) === 'en') url.searchParams.set('lang', 'en')
  else url.searchParams.delete('lang')
  return canonicalHref(url.pathname + url.search + url.hash)
}

export function switchLanguageHref(href, language) {
  const url = new URL(href, 'https://www.yingyaozw.com')
  if (normalizeLanguage(language) === 'en') url.searchParams.set('lang', 'en')
  else url.searchParams.delete('lang')
  return canonicalHref(url.pathname + url.search + url.hash)
}
