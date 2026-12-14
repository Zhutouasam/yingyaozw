import curatedRecords from './records.json' with { type: 'json' }
import communityRecords from './community.json' with { type: 'json' }
import categoryData from './categories.json' with { type: 'json' }
import { creatorPrice, creatorBasePrice } from './pricing.mjs'

const records = [...curatedRecords, ...communityRecords]

export const creators = records
export const recordById = new Map(records.map(record => [record.id, record]))
const categoryMap = new Map(categoryData.map(category => [category.id, category]))
const counts = new Map()
for (const record of records) for (const id of record.categories) counts.set(id, (counts.get(id) || 0) + 1)
export const creatorCategories = categoryData.map(category => ({ ...category, count: counts.get(category.id) || 0 }))
export const categoryLabel = (id, language = 'zh') => categoryMap.get(id)?.[language] || ''
export const normalizeSearch = value => String(value).normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase()
const searchRows = records.map(record => ({ record,
  budget: creatorBasePrice(record),
  text: normalizeSearch([record.id, record.name, record.description.zh, record.description.en,
    ...(record.methods || []).flatMap(method => [method.zh, method.en]),
    ...record.categories.flatMap(id => [categoryLabel(id), categoryLabel(id, 'en')])].join(' ')) }))
const indexes = new Map()
function priceOrder(a, b, language, direction) {
  const first = creatorPrice(a.record, language).value, second = creatorPrice(b.record, language).value
  if (first === null) return second === null ? 0 : 1
  if (second === null) return -1
  return direction * (first - second)
}
export function directoryIndex(language) {
  if (!indexes.has(language)) indexes.set(language, {
    source: searchRows,
    name: [...searchRows].sort((a, b) => a.record.name.localeCompare(b.record.name, language)),
    'price-asc': [...searchRows].sort((a, b) => priceOrder(a, b, language, 1)),
    'price-desc': [...searchRows].sort((a, b) => priceOrder(a, b, language, -1))
  })
  return indexes.get(language)
}
const budgetCache = new Map()
export function budgetOptions(language = 'zh') {
  if (budgetCache.has(language)) return budgetCache.get(language)
  const options = [...new Set(searchRows.filter(row => row.budget !== null).map(row => row.budget))]
    .map(value => {
      const record = { price: value, ...(value === 350 ? { source: 'community' } : {}) }
      const price = creatorPrice(record, language)
      return { value: String(value), text: price.text.replace(/^From /, '').replace(/ 起$/, ''), amount: price.value }
    }).sort((a, b) => a.amount - b.amount)
  budgetCache.set(language, options)
  return options
}
