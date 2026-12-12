import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore } from './store.mjs'
import { englishCatalogRecord, catalogTranslationMissing, catalogEnglish } from '../shared/catalog-english.mjs'
import { usdPrice } from '../shared/usd-pricing.mjs'

const fields = ['name', 'category', 'form', 'platform', 'time', 'traffic', 'desc']

test('英文目录：612项均保留，每个中文字段都有已维护英文，不依赖通用回退', () => {
  const store = openStore({ dbPath: ':memory:' })
  try {
    const catalog = store.publicCatalog()
    assert.equal(catalog.total, 612)
    for (const [category, rows] of Object.entries(catalog.categories)) {
      const localized = rows.map(englishCatalogRecord)
      assert.deepEqual(localized.map(row => row.id), rows.map(row => row.id))
      for (const [index, row] of rows.entries()) for (const field of fields) {
        assert.equal(catalogTranslationMissing(row[field]), false, `${category}:${row.id}:${field}`)
        assert.doesNotMatch(localized[index][field], /[\u3400-\u9fff]/, `${category}:${row.id}:${field}`)
        if (String(row[field] || '').trim()) assert.ok(localized[index][field].length > 0)
      }
      for (const row of rows) assert.deepEqual(row.price, localized.find(item => item.id === row.id).price)
    }
  } finally { store.close() }
})

test('套餐英文：保留20单、重发阈值、FBA/FBM、样品、授权；不删除含价格句', () => {
  assert.match(catalogEnglish('影响者视频基础款充值套餐，4000 元 / 20 单。'), /20 standard creator-video orders/)
  assert.match(catalogEnglish('发12-20个付费群组，100-150万受众。5天20单以下重发一次。条件：FBA产品，折扣≥40%OFF；提价≤10%；提示不能保证效果的帖子不重发。'), /12–20.*20 orders.*5 days.*FBA.*40%.*10%/)
  assert.match(catalogEnglish('下单默认同意寄样。'), /samples.*required/i)
  assert.match(catalogEnglish('有版权影响者视频'), /Usage Rights/)
  assert.match(catalogEnglish('FB群组（质保20单）'), /Repost Threshold/)
  assert.doesNotMatch(catalogEnglish('FB群组（质保20单）'), /guaranteed sales/i)
  assert.equal(catalogEnglish('新添且未翻译的报价'), 'Details available on request')
  const original = { id: 1099, name: '基础款', desc: '影响者视频基础款充值套餐，4000 元 / 20 单。', price: '4000 元 / 20 单', currency: 'CNY' }
  const en = englishCatalogRecord(original)
  assert.equal(usdPrice(en.price, en.currency).priceText, '$760 / 20 orders ($38 each)')
  assert.equal(original.name, '基础款')
})
