import { usdPrice } from '../usd-pricing.mjs'

const priceCache = new Map()
export function creatorPrice(record, language = 'zh') {
  const raw = String(record.price ?? '').trim(), locale = language === 'en' ? 'en' : 'zh'
  const key = `${locale}:${raw}`
  if (priceCache.has(key)) return priceCache.get(key)
  const numeric = /^\d+(?:\.\d+)?$/.test(raw)
  const usd = locale === 'en' ? usdPrice(raw, 'CNY') : null
  const result = Object.freeze(locale === 'en'
    ? { text: usd.priceText, value: usd.usdNumeric ? usd.priceValue : null, currency: 'USD' }
    : { text: numeric ? `¥${Number(raw).toLocaleString('zh-CN')}` : '价格待确认',
      value: numeric ? Number(raw) : null, currency: 'CNY' })
  if (priceCache.size >= 128) priceCache.delete(priceCache.keys().next().value)
  priceCache.set(key, result)
  return result
}
