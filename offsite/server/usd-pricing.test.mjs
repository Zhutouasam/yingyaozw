import test from 'node:test'
import assert from 'node:assert/strict'
import { usdPrice, usdPolicy, englishPriceRecord } from '../shared/usd-pricing.mjs'

test('美元报价：向上取整、最低加价、较高报价按比例加价', () => {
  assert.equal(usdPrice('200 起', 'CNY').priceText, 'From $40')
  assert.equal(usdPrice('500', 'CNY').priceText, '$90')
  assert.equal(usdPrice('25', 'USD').priceText, '$35')
  assert.equal(usdPrice('100', 'USD').priceText, '$120')
  assert.equal(usdPrice('100', 'EUR').priceValue, Math.ceil(100 / usdPolicy.ratesPerUsd.EUR * 1.2))
  assert.equal(usdPrice('250美金', 'CNY').priceValue, 300)
  assert.equal(usdPrice('100 USD / 20 单', 'CNY').currency, 'USD')
})

test('数量套餐：数量不换汇，总价严格等于整数单价乘数量且不贵于单买', () => {
  assert.equal(usdPrice('4000 元 / 20 单').priceText, '$760 / 20 orders ($38 each)')
  assert.equal(usdPrice('5000 元 / 20 单').priceText, '$900 / 20 orders ($45 each)')
  for (const total of [100, 200, 4000, 5000, 10000, 250000]) {
    const price = usdPrice(`${total} 元 / 20 单`)
    assert.equal(price.priceValue % 20, 0)
    assert.ok(price.priceValue <= usdPrice(String(total / 20)).priceValue * 20)
    assert.ok(price.priceValue >= Math.ceil(total / usdPolicy.ratesPerUsd.CNY))
  }
})

test('区间、单位、分档保留语义；不确定币种与复杂报价不猜测', () => {
  assert.equal(usdPrice('3,500-4,500').priceText, '$628–$807')
  assert.equal(usdPrice('248/398').priceText, '$48 / $72')
  assert.equal(usdPrice('5元/组').priceText, '$11 / group')
  for (const raw of ['咨询客服', '', '—', '2,500/ASIN；+500/变体', 'FBM210 FBA260', '100 USD + 20元', '1000/0单']) assert.equal(usdPrice(raw).priceText, 'Request a quote')
  assert.equal(usdPrice('❌ 不接').priceText, 'Unavailable')
  assert.equal(usdPrice('0').priceText, 'Free')
  assert.equal(usdPrice('100','GBP').priceText, 'Request a quote')
  const record={price:'500',currency:'CNY'}
  assert.equal(englishPriceRecord(record).priceValue,90)
  assert.deepEqual(record,{price:'500',currency:'CNY'})
})
