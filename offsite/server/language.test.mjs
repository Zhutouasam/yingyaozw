import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { t, format, languageHref, switchLanguageHref } from '../shared/language.mjs'
import { createWebsiteServer } from './index.mjs'

test('双语文案：保留未知内容、价格与非字符串，插值不执行 HTML', () => {
  assert.equal(t('首页', 'en'), 'Home')
  assert.equal(t('首页', 'zh'), '首页')
  for (const value of ['Client Channel', '未维护的客户原文', '¥1,500', null, 42]) assert.equal(t(value, 'en'), value)
  assert.equal(format('查看 {{0}} 详情', ['<script>'], 'en'), 'View details for <script>')
})

test('语言链接：保留分类、额外参数与锚点，外链及 API 不加语言参数', () => {
  assert.equal(languageHref('/quote?category=us#catalog', 'en'), '/quote?category=us&lang=en#catalog')
  assert.equal(switchLanguageHref('https://www.yingyaozw.com/quote?category=eu&lang=en#catalog', 'zh'), '/quote?category=eu&lang=zh#catalog')
  for (const href of ['#about', 'https://example.com/', '//example.com/', 'mailto:a@example.com', '/api/home', '/assets/logo.jpg']) assert.equal(languageHref(href, 'en'), href)
})

test('生产双语路由：无需 JavaScript 即可读英文正文、元信息和问答，中文保持可用', async () => {
  const { server } = createWebsiteServer({ dbPath: ':memory:' })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    const paths = ['/', '/quote', '/buyer-qa/', '/services/amazon-offsite/', '/services/facebook-groups/', '/services/influencer-video/', '/services/pr-media/']
    for (const path of paths) {
      const response = await fetch(base + path + '?lang=en')
      assert.equal(response.status, 200, path)
      const html = await response.text()
      assert.match(html, /<html lang="en">/, path)
      assert.match(html, /<h1[^>]*>[^]*?(?:Great products|Ecommerce|Offsite|Amazon|Facebook|Influencer|PR)/, path)
      assert.ok(html.includes(`rel="canonical" href="https://www.yingyaozw.com${path}?lang=en"`), path)
      assert.ok(html.includes(`hreflang="zh-CN" href="https://www.yingyaozw.com${path}"`), path)
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1])['@graph']
      assert.ok(graph.some(item => item['@type'] === 'WebPage' && item.inLanguage === 'en' && item.url.endsWith('?lang=en')), path)
      assert.doesNotMatch(html.match(/<meta name="description"[^>]*>/)[0], /[\u3400-\u9fff]/)
      const chinese = await (await fetch(base + path + '?lang=zh')).text()
      assert.match(chinese, /<html lang="zh-CN">/)
      assert.match(chinese, /深圳市荧耀科技有限公司/)
    }
    const faq = await (await fetch(base + '/buyer-qa/?lang=en')).text()
    assert.equal((faq.match(/<article id="P\d+">/g) || []).length, 24)
    const redirect = await fetch(base + '/services/pr-media?lang=en', { redirect: 'manual' })
    assert.equal(redirect.status, 308)
    assert.equal(redirect.headers.get('location'), '/services/pr-media/?lang=en')
    assert.match(await (await fetch(base + '/?lang=invalid')).text(), /<html lang="zh-CN">/)
  } finally {
    const closed = once(server, 'close')
    server.close(); await closed
  }
})
