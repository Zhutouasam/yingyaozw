// 固定报价汇率快照，避免同一询价单因实时请求出现不同价格。
export const usdPolicy = Object.freeze({
  date: '2026-12-12', source: 'https://open.er-api.com/v6/latest/USD',
  ratesPerUsd: { CNY: 6.692041, USD: 1, EUR: 0.926505 },
  minimumMarkup: 10, markupRate: 0.2, packageDiscount: 0.05
})
const number = String.raw`(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`
const currencyToken = /(?:人民币|RMB|CNY|美元|美金|USD|欧元|EUR|[¥￥$€]|元)/gi
const parseAmount = text => Number(text.replaceAll(',', ''))
const display = value => value.toLocaleString('en-US')
const ceilDollar = value => Math.ceil(Number(value.toFixed(8)))

function sourceCurrency(raw, fallback) {
  const flags = [
    ['USD', /美元|美金|USD|\$/i], ['EUR', /欧元|EUR|€/i], ['CNY', /人民币|RMB|CNY|[¥￥]|元/i]
  ].filter(([, pattern]) => pattern.test(raw)).map(([code]) => code)
  return flags.length > 1 ? null : flags[0] || fallback || 'CNY'
}
function sellAmount(amount, currency) {
  if (amount === 0) return 0
  const converted = amount / usdPolicy.ratesPerUsd[currency]
  return ceilDollar(converted + Math.max(usdPolicy.minimumMarkup, converted * usdPolicy.markupRate))
}
function result(text, value, numeric = true) {
  return { priceText: text, priceValue: value, currency: 'USD', usdNumeric: numeric }
}
const quote = () => result('Request a quote', 0, false)

export function usdPrice(rawValue, currency = 'CNY') {
  const raw = String(rawValue ?? '').replace(/\s+/g, ' ').trim()
  if (/不接|不承接/.test(raw)) return result('Unavailable', 0, false)
  if (/^(?:免费|free|0)$/i.test(raw)) return result('Free', 0, false)
  if (!raw || /咨询|待确认|优惠|折|券|免费使用/.test(raw)) return quote()
  const source = sourceCurrency(raw, currency)
  if (!source || !Object.hasOwn(usdPolicy.ratesPerUsd, source)) return quote()
  const body = raw.replace(currencyToken, '').trim()
  const packageMatch = body.match(new RegExp(`^(${number})\\s*/\\s*(\\d+)\\s*(单|次|条|个|组)$`))
  if (packageMatch) return packagePrice(packageMatch, source)
  const suffixMatch = body.match(new RegExp(`^(${number})(?:\\s*(起)|\\s*/\\s*(组|个|条|次|月|年|ASIN))?$`, 'i'))
  if (suffixMatch) {
    const amount = sellAmount(parseAmount(suffixMatch[1]), source)
    const units = { '组': 'group', '个': 'item', '条': 'post', '次': 'delivery', '月': 'month', '年': 'year', ASIN: 'ASIN' }
    const unit = suffixMatch[3] && units[suffixMatch[3]]
    return result(`${suffixMatch[2] ? 'From ' : ''}$${display(amount)}${unit ? ' / ' + unit : ''}`, amount)
  }
  const range = body.match(new RegExp(`^(${number})\\s*([-–~～/])\\s*(${number})\\s*(起)?$`))
  if (range) {
    const first = sellAmount(parseAmount(range[1]), source), last = sellAmount(parseAmount(range[3]), source)
    if (last < first) return quote()
    const separator = range[2] === '/' ? ' / ' : '–'
    return result(`${range[4] ? 'From ' : ''}$${display(first)}${separator}$${display(last)}`, first)
  }
  // 附加变体费、FBM/FBA组合、折扣与不明计价方式不进行猜测。
  return quote()
}

function packagePrice(match, currency) {
  const total = parseAmount(match[1]), quantity = Number(match[2])
  if (!Number.isSafeInteger(quantity) || quantity <= 0 || total <= 0) return quote()
  const convertedUnit = total / quantity / usdPolicy.ratesPerUsd[currency]
  const retailUnit = sellAmount(total / quantity, currency)
  const markedUnit = convertedUnit + Math.max(usdPolicy.minimumMarkup, convertedUnit * usdPolicy.markupRate)
  const discountedUnit = Math.min(retailUnit, ceilDollar(markedUnit * (1 - usdPolicy.packageDiscount)))
  const totalUsd = discountedUnit * quantity
  if (!Number.isSafeInteger(totalUsd)) return quote()
  const unit = { '单': 'orders', '次': 'deliveries', '条': 'posts', '个': 'items', '组': 'groups' }[match[3]]
  return result(`$${display(totalUsd)} / ${quantity} ${unit} ($${display(discountedUnit)} each)`, totalUsd)
}

export function englishPriceRecord(record) {
  return { ...usdPrice(record.price, record.currency), sourcePrice: record.price, sourceCurrency: record.currency }
}
