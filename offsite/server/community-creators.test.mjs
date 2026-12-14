import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import profiles from '../shared/creators/community.json' with { type: 'json' }
import provenance from '../shared/creators/community-provenance.json' with { type: 'json' }
import { creators, directoryState, directoryResults, cleanSelection, shortlistText, categoryLabel } from '../shared/creators/model.mjs'
import { creatorPrice } from '../shared/creators/pricing.mjs'

const root = resolve(import.meta.dirname, '..')
const lookup = query => directoryResults({ state: directoryState(query) })

test('公开发现名单：合并重复店铺，原有422人保持，来源分类与ID不冲突', () => {
  assert.equal(provenance.originalRecords, 981)
  assert.equal(profiles.length, 979)
  assert.equal(provenance.mergedDuplicateRecords, 2)
  assert.equal(creators.length, 1401)
  assert.equal(new Set(creators.map(record => record.id)).size, 1401)
  assert.equal(lookup('?source=community').total, 979)
  assert.equal(lookup('?source=curated').total, 422)
  assert.equal(lookup('?source=community&q=SI0000').records[0].name, 'The Sprinkle Topped Teacher LLC')
  assert.equal(lookup('?source=curated&q=SI0000').total, 0)
  assert.equal(lookup('?source=community&budget=300').total, 0)
  assert.equal(lookup('?source=community&budget=350').total, 979)
  assert.ok(lookup('?source=community&category=crafts').total > 0)
  for (const record of profiles) for (const category of record.categories) assert.ok(categoryLabel(category))
})

test('不公开联系人、外链或伪造报价；已知字段白名单约束整个公开数据', () => {
  const keys = ['avatar', 'biography', 'categories', 'description', 'id', 'methods', 'name', 'price', 'snapshotDate', 'source', 'sourceRecordCount']
  for (const record of profiles) {
    assert.deepEqual(Object.keys(record).sort(), keys)
    assert.match(record.id, /^SI\d{4}$/)
    assert.equal(record.price, '350 起')
    assert.equal(creatorPrice(record, 'en').text, 'From $80')
    assert.equal(creatorPrice(record, 'zh').text, '¥350 起')
    const text = [record.name, record.biography, record.description.zh, record.description.en].join(' ')
    assert.doesNotMatch(text, /@|mailto:|https?:\/\/|www\.|\+?\d[\d ()-]{7,}\d/i)
    assert.doesNotMatch(JSON.stringify(record), /"(?:email|phone|contact|amazon_storefront)"/)
    if (record.avatar) {
      assert.match(record.avatar, /^\/assets\/amazon-creators-20261214\/SI\d{4}\.jpg$/)
      assert.ok(existsSync(resolve(root, 'public', record.avatar.slice(1))))
    }
  }
  const text = shortlistText({ selected: cleanSelection(['SI0000', 'YY001']), language: 'en' })
  assert.match(text, /SI0000/)
  assert.match(text, /Starting-price reference subtotal: From \$135/)
  assert.doesNotMatch(text, /@|amazon\.com\/shop/)
})

test('生产Markdown可检索新名单且没有联系方式；不提供原始名单下载', () => {
  for (const file of ['creators.md', 'creators.en.md']) {
    const text = readFileSync(resolve(root, 'dist', file), 'utf8')
    assert.match(text, /SI0000/)
    assert.doesNotMatch(text, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
    assert.doesNotMatch(text, /mailto:|amazon_influencers\.(json|xlsx|csv)/i)
  }
})

test('用户指定350元起与80美元起：起价小计、排序预算同币种，不误当最终费用', () => {
  assert.equal(creatorPrice(profiles[0], 'en').value, 80)
  assert.equal(creatorPrice(profiles[0], 'zh').value, 350)
  const english = directoryResults({ state: directoryState('?source=community&budget=350'), language: 'en' })
  assert.equal(english.total, 979)
  assert.ok(english.records.every(record => creatorPrice(record, 'en').value <= 80))
  assert.match(shortlistText({ selected: ['SI0000', 'YY001'], language: 'en' }), /Starting-price reference subtotal: From \$135/)
  assert.match(shortlistText({ selected: ['SI0000', 'YY001'], language: 'zh' }), /参考起价小计: ¥650 起/)
})
