import { creators, creatorCategories, recordById } from './search-index.mjs'

export const MAX_COMPARE = 3
const facetCache = new Map()
for (const source of ['', 'curated', 'community']) {
  const records = creators.filter(record => !source || (record.source || 'curated') === source)
  const counts = new Map()
  for (const record of records) for (const id of record.categories) counts.set(id, (counts.get(id) || 0) + 1)
  facetCache.set(source, Object.freeze({ total: records.length,
    categories: Object.freeze(creatorCategories.map(category => Object.freeze({ ...category, count: counts.get(category.id) || 0 }))) }))
}
export const sourceFacets = source => facetCache.get(source) || facetCache.get('')
export function toggleComparison(current, id) {
  const clean = Array.isArray(current) ? [...new Set(current.filter(value => recordById.has(value)))].slice(0, MAX_COMPARE) : []
  if (clean.includes(id)) return clean.filter(value => value !== id)
  return recordById.has(id) && clean.length < MAX_COMPARE ? [...clean, id] : clean
}
export const comparisonRecords = ids => ids.map(id => recordById.get(id)).filter(Boolean).slice(0, MAX_COMPARE)
