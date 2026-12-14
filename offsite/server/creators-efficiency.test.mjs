import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from '../shared/creators/model.mjs'

const pending = model.creators.find(record => record.price === '待确认').id
test('按单人最高参考预算筛选，切换语言后保留同一批红人', () => {
  const state = model.directoryState('?budget=300')
  assert.equal(state.budget, '300')
  assert.equal(model.directoryState('?budget=invalid').budget, '')
  for (const language of ['zh', 'en']) {
    const result = model.directoryResults({ state, language })
    assert.equal(result.total, 208)
    assert.ok(result.records.every(record => record.price === '300'))
  }
})
test('搜索支持多个关键词与中英文品类，不要求客户知道红人姓名', () => {
  for (const query of ['home travel', '家居 旅行', 'MIKE smith']) {
    const result = model.directoryResults({ state: { ...model.directoryState(), query }, language: 'en' })
    assert.ok(result.records.some(record => record.id === 'YY001'), query)
  }
})
test('预算菜单来自真实价格，中文和USD显示共用现有定价结果', () => {
  assert.equal(typeof model.budgetOptions, 'function')
  assert.deepEqual(model.budgetOptions('zh').map(item => item.text), ['¥300', '¥350', '¥400', '¥500', '¥600'])
  assert.deepEqual(model.budgetOptions('en').map(item => item.text), ['$55', '$72', '$80', '$90', '$108'])
})
test('本页批量加入去重且保留已选，50人上限不被绕过', () => {
  assert.equal(typeof model.addSelection, 'function')
  assert.deepEqual(model.addSelection(['YY001'], ['YY001', 'YY002', 'bad']), ['YY001', 'YY002'])
  const existing = model.creators.slice(0, 49).map(record => record.id)
  const selected = model.addSelection(existing, model.creators.slice(48, 60).map(record => record.id))
  assert.equal(selected.length, 50)
  assert.deepEqual(selected.slice(0, 49), existing)
})
test('意向参考小计不把待确认当零价，英文按每位整数销售价求和', () => {
  assert.equal(typeof model.selectionSummary, 'function')
  for (const [language, expected] of [['zh', '¥700'], ['en', '$127']]) {
    const summary = model.selectionSummary({ selected: ['YY001', 'YY002', pending, 'bad', 'YY001'], language })
    assert.equal(summary.text, expected)
    assert.equal(summary.count, 3)
    assert.equal(summary.pending, 1)
  }
})
test('复制内容包含真实参考小计和客户补充需求，超长需求有界', () => {
  const text = model.shortlistText({ selected: ['YY001', 'YY002'], language: 'en', brief: 'Product: https://example.com/item\nMarket: US' })
  assert.match(text, /\$127/)
  assert.match(text, /Product: https:\/\/example.com\/item/)
  assert.match(text, /Market: US/)
  const long = model.shortlistText({ selected: ['YY001'], brief: 'x'.repeat(5000) })
  assert.ok(long.length < 2000)
})
test('全部待确认时小计不显示零元，避免被误解为免费', () => {
  assert.equal(model.selectionSummary({ selected: [pending] }).text, '价格待确认')
  assert.equal(model.selectionSummary({ selected: [pending], language: 'en' }).text, 'Request a quote')
})
