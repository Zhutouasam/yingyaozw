import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceFacets, toggleComparison, comparisonRecords } from '../shared/creators/experience.mjs'
import { creators, directoryState, directoryResults } from '../shared/creators/model.mjs'

test('来源统计缓存正确，切换筛选不重新遍历资料；类别数量不混来源', () => {
  assert.equal(sourceFacets('community'), sourceFacets('community'))
  assert.equal(sourceFacets('community').total, 979)
  assert.equal(sourceFacets('curated').total, 422)
  assert.equal(sourceFacets('').total, 1401)
  for (const source of ['', 'curated', 'community']) for (const category of sourceFacets(source).categories) {
    const actual = creators.filter(record => (!source || (record.source || 'curated') === source) && record.categories.includes(category.id)).length
    assert.equal(category.count, actual)
  }
})

test('对比限定真实资料、去重、最多3人，可移除再添加，不改变意向记录', () => {
  let ids = toggleComparison([], 'SI0000')
  ids = toggleComparison(ids, 'YY001')
  ids = toggleComparison(ids, 'SI0002')
  assert.deepEqual(toggleComparison(ids, 'YY002'), ids)
  assert.deepEqual(toggleComparison(ids, 'unknown'), ids)
  assert.deepEqual(comparisonRecords(ids).map(record => record.id), ids)
  assert.deepEqual(toggleComparison(ids, 'YY001'), ['SI0000', 'SI0002'])
  assert.deepEqual(toggleComparison(['unknown', 'YY001', 'YY001'], 'SI0000'), ['YY001', 'SI0000'])
})

test('移除单一筛选保留其他条件，直接跳页限制边界', () => {
  const state = directoryState('?source=community&category=home&budget=350&q=teacher&page=3')
  const removed = { ...state, query: '', page: 1 }
  assert.equal(removed.source, 'community')
  assert.equal(removed.category, 'home')
  assert.ok(directoryResults({ state: removed }).total > 0)
  assert.equal(directoryResults({ state: { ...directoryState('?source=community'), page: 100000 } }).page, 82)
})
