import { creatorPrice } from './pricing.mjs'
import { creators, creatorCategories, recordById, categoryLabel, directoryIndex, normalizeSearch, budgetOptions } from './search-index.mjs'
export { creators, creatorCategories, categoryLabel, budgetOptions }
export const PAGE_SIZE = 12
export const SHORTLIST_KEY = 'yingyao-creators-v1'
export const MAX_SHORTLIST = 50
export const BRIEF_LIMIT = 1000
const budgets = new Set(budgetOptions().map(option => option.value))
export function cleanSelection(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => recordById.has(id)))].slice(0, MAX_SHORTLIST) : []
}
export const addSelection = (selected, additional) => cleanSelection([...cleanSelection(selected), ...cleanSelection(additional)])
export function directoryState(search = '') {
  const params = new URLSearchParams(search)
  return { query: (params.get('q') || '').slice(0, 120),
    source: ['curated', 'community'].includes(params.get('source')) ? params.get('source') : '',
    category: creatorCategories.some(item => item.id === params.get('category')) ? params.get('category') : '',
    budget: budgets.has(params.get('budget')) ? params.get('budget') : '',
    sort: ['name', 'price-asc', 'price-desc'].includes(params.get('sort')) ? params.get('sort') : 'source',
    selectedOnly: params.get('saved') === '1', page: Math.max(1, Number.parseInt(params.get('page'), 10) || 1) }
}
export function directoryResults({ state, language = 'zh', selected = [] }) {
  const terms = normalizeSearch(state.query.trim()).split(/\s+/).filter(Boolean), saved = new Set(selected)
  const budget = budgetOptions(language).find(option => option.value === state.budget)?.amount ?? null
  const order = directoryIndex(language)[state.sort] || directoryIndex(language).source
  const filtered = order.filter(({ record, text, budget: price }) =>
    (!state.source || (record.source || 'curated') === state.source) &&
    (!state.category || record.categories.includes(state.category)) &&
    (!state.selectedOnly || saved.has(record.id)) &&
    (budget === null || (creatorPrice(record, language).value !== null && creatorPrice(record, language).value <= budget)) && terms.every(term => text.includes(term)))
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)), page = Math.min(state.page, pages)
  return { total: filtered.length, pages, page, records: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(row => row.record) }
}
export function selectionSummary({ selected, language = 'zh' }) {
  const records = cleanSelection(selected).map(id => recordById.get(id))
  const prices = records.map(record => creatorPrice(record, language).value)
  const value = prices.reduce((sum, price) => sum + (price ?? 0), 0)
  const pending = prices.filter(price => price === null).length
  const starting = records.some(record => creatorPrice(record, language).starting)
  const text = pending && pending === records.length ? (language === 'en' ? 'Request a quote' : '价格待确认')
    : `${language === 'en' ? '$' : '¥'}${value.toLocaleString(language === 'en' ? 'en-US' : 'zh-CN')}`
  return { count: records.length, pending, value, starting,
    text: starting ? (language === 'en' ? 'From ' + text : text + ' 起') : text }
}
export function shortlistText({ selected, language = 'zh', brief = '' }) {
  const english = language === 'en', summary = selectionSummary({ selected, language })
  const header = english ? 'Yingyao Offsite · Creator shortlist' : '荧耀站外 · 红人意向清单'
  const lines = cleanSelection(selected).map(id => recordById.get(id)).map(record =>
    `${record.id} · ${record.name} · ${record.categories.map(id => categoryLabel(id, language)).join(' / ')} · ${creatorPrice(record, language).text}`)
  const subtotal = `${summary.starting ? (english ? 'Starting-price reference subtotal' : '参考起价小计') : (english ? 'Reference subtotal' : '已知价格参考小计')}: ${summary.text}`
  const pending = summary.pending ? `${english ? 'Additional creators requiring a quote' : '另有待确认价格的红人'}: ${summary.pending}` : ''
  const details = String(brief).trim().slice(0, BRIEF_LIMIT)
  const note = english ? 'Confirm fit, availability, sample shipping, usage rights and final pricing before booking.'
    : '请确认产品适配、排期、寄样、素材授权与最终报价；参考小计不是最终订单金额。'
  return [header, ...lines, '', subtotal, pending, details && `${english ? 'Campaign brief' : '补充合作需求'}:\n${details}`, '', note].filter(line => line !== false).join('\n')
}
