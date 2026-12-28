import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { once } from 'node:events'
import { createWebsiteServer } from './index.mjs'
import curatedRecords from '../shared/creators/records.json' with { type: 'json' }
import { creatorPrice } from '../shared/creators/pricing.mjs'
import { creators, creatorCategories, categoryLabel, directoryState, directoryResults,
  cleanSelection, shortlistText, PAGE_SIZE, MAX_SHORTLIST } from '../shared/creators/model.mjs'

const root = resolve(import.meta.dirname, '..')
test('红人资料与授权参考价格完整，双语介绍和422张头像一一对应', () => {
  assert.equal(curatedRecords.length, 422)
  assert.equal(new Set(curatedRecords.map(record => record.id)).size, 422)
  assert.equal(creatorCategories.length, 22)
  for (const record of curatedRecords) {
    assert.deepEqual(Object.keys(record).sort(), ['avatar', 'categories', 'description', 'id', 'name', 'price'])
    assert.match(record.id, /^YY\d{3}$/)
    assert.ok(record.description.zh && record.description.en && record.name)
    assert.doesNotMatch(record.description.en, /\p{Script=Han}/u)
    assert.equal(record.avatar, `/assets/creators-20261214/${record.id}.jpg`)
    assert.ok(existsSync(resolve(root, 'public', record.avatar.slice(1))))
    for (const category of record.categories) assert.ok(categoryLabel(category, 'en'))
  }
  assert.equal(categoryLabel('home'), '家居生活')
  assert.equal(curatedRecords.filter(record => record.categories.includes('home')).length, 194)
})
test('分类、关键词和意向交叉筛选按人去重，分页边界与无结果正常', () => {
  const lookup = values => directoryResults({ state: { ...directoryState(), source: 'curated', ...values } })
  assert.equal(lookup({}).records.length, PAGE_SIZE)
  assert.equal(lookup({ query: 'yy001' }).records[0].name, 'Mike Smith')
  assert.equal(lookup({ category: 'home' }).total, 194)
  assert.equal(lookup({ category: 'travel', query: 'YY001' }).total, 1)
  assert.equal(lookup({ category: 'pets', query: 'YY001' }).total, 0)
  assert.equal(lookup({ page: 9999 }).page, 36)
  assert.equal(lookup({ page: 9999 }).records.length, 2)
  assert.equal(lookup({ query: 'no-such-name', page: 5 }).page, 1)
  const selected = directoryResults({ state: { ...directoryState(), category: 'home', selectedOnly: true }, selected: ['YY001', 'YY003'] })
  assert.deepEqual(selected.records.map(record => record.id), ['YY001'])
  assert.ok(directoryResults({ state: { ...directoryState(), query: 'travel' }, language: 'en' }).total > 0)
  const names = lookup({ sort: 'name' }).records.map(record => record.name)
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'zh')))
})
test('URL与浏览器存储输入归一化，意向导出保留编号与同币种参考价格', () => {
  assert.deepEqual(directoryState('?category=invalid&page=-2&sort=wrong'), directoryState())
  assert.equal(directoryState('?q=' + 'a'.repeat(200)).query.length, 120)
  assert.deepEqual(cleanSelection(['YY001', 'YY001', 'unknown', { id: 'YY002' }]), ['YY001'])
  assert.deepEqual(cleanSelection({ length: 1 }), [])
  assert.equal(cleanSelection(creators.map(record => record.id)).length, MAX_SHORTLIST)
  for (const language of ['zh', 'en']) {
    const text = shortlistText({ selected: ['YY001'], language })
    assert.match(text, /YY001 · Mike Smith/)
    assert.doesNotMatch(text, /佣金/)
    assert.ok(text.includes(language === 'en' ? '$55' : '¥300'))
    if (language === 'en') assert.doesNotMatch(text, /\p{Script=Han}/u)
  }
})
test('红人页正式路由、双语正文、规范网址、资源、站点地图及私密源文件隔离', async () => {
  const website = createWebsiteServer({ dbPath: ':memory:' })
  website.server.listen(0, '127.0.0.1'); await once(website.server, 'listening')
  const base = `http://127.0.0.1:${website.server.address().port}`
  try {
    for (const language of ['zh', 'en']) {
      const path = '/creators/' + (language === 'en' ? '?lang=en' : '')
      const response = await fetch(base + path), html = await response.text()
      assert.equal(response.status, 200)
      assert.match(html, /Mike Smith/)
      assert.match(html, /creator-card/)
      assert.ok(html.includes(`rel="canonical" href="https://www.yingyaozw.com${path}"`))
      assert.doesNotMatch(html, /佣金|creatorsindex\.md/)
      if (language === 'en') assert.doesNotMatch(html.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<p lang="zh-CN">[\s\S]*?<\/p>/g, ''), /\p{Script=Han}/u)
      for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"?]+)"/g)) assert.equal((await fetch(base + match[1])).status, 200, match[1])
    }
    const redirect = await fetch(base + '/creators?lang=en', { redirect: 'manual' })
    assert.equal(redirect.status, 301); assert.equal(redirect.headers.get('location'), '/creators/?lang=en')
    assert.equal((await fetch(base + '/creators/', { method: 'HEAD' })).status, 200)
    assert.equal((await fetch(base + '/荧耀红人列表(1).xlsx')).status, 404)
    for (const path of ['/creators.md', '/creators.en.md']) assert.equal((await fetch(base + path)).status, 200)
    const sitemap = await (await fetch(base + '/sitemap.xml')).text()
    assert.match(sitemap, /https:\/\/www.yingyaozw.com\/creators\/\?lang=en/)
    assert.match(readFileSync(resolve(root, 'dist/home.en.html'), 'utf8'), /href="\/creators\/\?lang=en"/)
  } finally { const closed = once(website.server, 'close'); website.server.close(); await closed }
})

test('红人授权价格复用USD规则，待确认保留状态且两向排序均排最后', () => {
  for (const [raw, usd] of [['300', '$55'], ['400', '$72'], ['500', '$90'], ['600', '$108']]) {
    assert.equal(creatorPrice({ price: raw }, 'en').text, usd)
    assert.equal(creatorPrice({ price: raw }, 'zh').text, `¥${raw}`)
  }
  assert.equal(creators.filter(record => record.price === '待确认').length, 5)
  assert.equal(creatorPrice({ price: '待确认' }, 'en').text, 'Request a quote')
  assert.equal(creatorPrice({ price: '待确认' }).value, null)
  for (const language of ['zh', 'en']) for (const sort of ['price-asc', 'price-desc']) {
    const state = directoryState(`?sort=${sort}`)
    assert.equal(state.sort, sort)
    const first = directoryResults({ state, language }).records[0]
    assert.equal(first.price, sort === 'price-asc' ? '300' : '600')
    const last = directoryResults({ state: { ...state, page: 9999 }, language }).records
    assert.ok(last.slice(-5).every(record => creatorPrice(record, language).value === null))
  }
})
