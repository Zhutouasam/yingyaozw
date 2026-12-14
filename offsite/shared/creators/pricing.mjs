import { usdPrice } from '../usd-pricing.mjs'

export function creatorBasePrice(record) {
  const match = String(record.price ?? '').trim().match(/^(\d+(?:\.\d+)?)\s*(起)?$/)
  return match ? Number(match[1]) : null
}

const priceCache = new Map()
export function creatorPrice(record, language = 'zh') {
  const raw = String(record.price ?? '').trim(), locale = language === 'en' ? 'en' : 'zh'
  const key = `${record.source || 'curated'}:${locale}:${raw}`
  if (priceCache.has(key)) return priceCache.get(key)
  const base = creatorBasePrice(record), starting = /起$/.test(raw), numeric = base !== null
  const usd = locale === 'en' ? (record.source === 'community'
    ? { priceText: 'From $80', priceValue: 80, usdNumeric: true } : usdPrice(raw, 'CNY')) : null
  const result = Object.freeze(locale === 'en'
    ? { text: usd.priceText, value: usd.usdNumeric ? usd.priceValue : null, currency: 'USD', starting }
    : { text: numeric ? `¥${base.toLocaleString('zh-CN')}${starting ? ' 起' : ''}` : '价格待确认',
      value: base, currency: 'CNY', starting })
  if (priceCache.size >= 128) priceCache.delete(priceCache.keys().next().value)
  priceCache.set(key, result)
  return result
}
