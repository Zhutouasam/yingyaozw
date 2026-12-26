import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { createWebsiteServer } from './index.mjs'
import { openStore } from './store.mjs'
import { freezePublicContent } from '../scripts/freeze-public-content.mjs'

const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aEhkAAAAASUVORK5CYII='

test('独立后台：全部内容写入、图片与询价保持隔离，重启后官网不变', async t => {
  const directory = mkdtempSync(join(tmpdir(), 'yingyao-isolation-'))
  const dbPath = join(directory, 'admin.sqlite'), publicDbPath = join(directory, 'public.sqlite')
  let website, base, cookie = '', csrf = ''
  const start = async isolated => {
    website = createWebsiteServer({ dbPath, ...(isolated ? { publicDbPath } : {}) })
    website.server.listen(0, '127.0.0.1'); await once(website.server, 'listening')
    base = `http://127.0.0.1:${website.server.address().port}`
  }
  const stop = async () => { const closed = once(website.server, 'close'); website.server.close(); await closed; website = null }
  const request = async (path, body, authorized = true, method = 'PATCH') => {
    const response = await fetch(base + path, { method: body ? method : 'GET', headers: {
      'Content-Type': 'application/json', Origin: base,
      ...(authorized ? { Cookie: cookie, 'X-CSRF-Token': csrf } : {})
    }, ...(body ? { body: JSON.stringify(body) } : {}) })
    const value = await response.json()
    assert.ok(response.ok, `${path}: ${response.status} ${JSON.stringify(value)}`)
    return { body: value, headers: response.headers }
  }
  try {
    await start(false)
    const setup = await request('/api/auth/setup', { username: 'isolation-admin', password: 'isolated-test-password' }, false, 'POST')
    cookie = setup.headers.get('set-cookie').split(';')[0]; csrf = setup.body.user.csrfToken
    const originalSettings = (await request('/api/admin/site')).body
    await request('/api/admin/site', { ...originalSettings, wechatQr: image })
    const originalCase = (await request('/api/admin/cases', { title: '原有案例', category: '家居', desc: '原有内容', is_visible: true, sort_order: 1, image }, true, 'POST')).body.item
    const baselineCatalog = (await request('/api/catalog')).body
    const baselineHome = (await request('/api/home')).body
    const baselineQr = Buffer.from(await (await fetch(base + '/api/wechat-qr')).arrayBuffer())
    const baselineImage = Buffer.from(await (await fetch(base + originalCase.image)).arrayBuffer())
    await stop()
    await freezePublicContent({ dbPath, publicDbPath })
    const snapshot = openStore({ dbPath: publicDbPath, readOnly: true })
    assert.equal(snapshot.db.prepare('SELECT COUNT(*) AS n FROM admins').get().n, 0)
    assert.throws(() => snapshot.saveSiteSettings({ ...snapshot.siteSettings(), email: 'blocked@example.com' }), /readonly|read-only/i)
    snapshot.close()
    await start(true)
    await t.test('资源编辑、状态、目录和业务板块只改变后台', async () => {
      const catalog = (await request('/api/admin/catalog')).body
      const record = catalog.records.find(item => item.category_id === 'us' && item.status === 'published')
      const edited = (await request(`/api/admin/records/${encodeURIComponent(record.entryId)}`, { ...record, name: '内部资源', price: '999999' })).body.item
      await request(`/api/admin/records/${encodeURIComponent(record.entryId)}/status`, { status: 'deleted', version: edited.version })
      const category = catalog.categoryMeta.find(item => item.id === 'us')
      await request('/api/admin/categories/us', { ...category, label: '内部目录', is_visible: false })
      const group = catalog.groups[0]
      await request(`/api/admin/groups/${group.id}`, { ...group, title: '内部板块', is_deleted: true })
      const newGroup = (await request('/api/admin/groups', { title: '新内部板块', sort_order: 20, is_deleted: false }, true, 'POST')).body.item
      const newCategory = (await request('/api/admin/categories', { label: '新内部目录', group_id: newGroup.id, icon: '', sort_order: 1, is_visible: true }, true, 'POST')).body.item
      await request('/api/admin/records', { ...record, category_id: newCategory.id, name: '新内部资源', status: 'published' }, true, 'POST')
      const admin = (await request('/api/admin/catalog')).body
      assert.equal(admin.records.find(item => item.entryId === record.entryId).status, 'deleted')
      assert.equal(admin.categoryMeta.find(item => item.id === 'us').label, '内部目录')
      assert.deepEqual((await request('/api/catalog', null, false)).body, baselineCatalog)
      assert.deepEqual((await request('/api/catalog')).body, baselineCatalog, '登录用户访问官网也读取官网快照')
    })
    await t.test('品牌资料、二维码和案例原图不随后台保存变化', async () => {
      const settings = (await request('/api/admin/site')).body
      await request('/api/admin/site', { ...settings, email: 'internal@example.com', wechatQr: '' })
      await request(`/api/admin/cases/${originalCase.id}`, { ...originalCase, title: '内部案例', is_visible: false, image: undefined })
      const added = (await request('/api/admin/cases', { title: '新增内部素材', category: '测试', desc: '内部', is_visible: true, sort_order: 2, image }, true, 'POST')).body.item
      assert.match(added.image, /^\/api\/admin\/case-images\//)
      assert.equal((await fetch(base + added.image)).status, 401)
      assert.equal((await fetch(base + added.image, { headers: { Cookie: cookie } })).status, 200)
      assert.equal((await fetch(base + `/api/case-images/${added.id}`, { headers: { Cookie: cookie } })).status, 404)
      assert.equal((await request('/api/admin/site')).body.email, 'internal@example.com')
      assert.deepEqual((await request('/api/home', null, false)).body, baselineHome)
      assert.deepEqual(Buffer.from(await (await fetch(base + '/api/wechat-qr')).arrayBuffer()), baselineQr)
      assert.deepEqual(Buffer.from(await (await fetch(base + originalCase.image)).arrayBuffer()), baselineImage)
    })
    await t.test('官网询价按官网价格解析，仍保存到客户需求工作区', async () => {
      const row = baselineCatalog.categories.us[0]
      await request('/api/inquiries', { requestKey: randomUUID(), name: '测试', contact: 'test@example.com', category: '测试', consent: true, selectionIds: [`us:${row.id}`] }, false, 'POST')
      const inquiries = (await request('/api/admin/inquiries')).body.items
      assert.equal(inquiries.length, 1)
      assert.equal(inquiries[0].selections[0].price, row.price)
      assert.notEqual(inquiries[0].selections[0].price, '999999')
    })
    await t.test('重启保持独立持久化，重复生成不能覆盖官网快照', async () => {
      await stop()
      await assert.rejects(freezePublicContent({ dbPath, publicDbPath }), { code: 'EEXIST' })
      await start(true)
      assert.equal((await request('/api/admin/site')).body.email, 'internal@example.com')
      assert.equal((await request('/api/admin/inquiries')).body.items.length, 1)
      assert.deepEqual((await request('/api/catalog', null, false)).body, baselineCatalog)
      assert.deepEqual((await request('/api/home', null, false)).body, baselineHome)
    })
  } finally { if (website) await stop(); rmSync(directory, { recursive: true, force: true }) }
})

test('官网数据库缺失或路径与后台相同时拒绝启动，避免悄悄恢复同步', () => {
  const directory = mkdtempSync(join(tmpdir(), 'yingyao-isolation-invalid-'))
  const dbPath = join(directory, 'admin.sqlite')
  try {
    assert.throws(() => createWebsiteServer({ dbPath, publicDbPath: dbPath }), /不同文件/)
    assert.throws(() => createWebsiteServer({ dbPath, publicDbPath: join(directory, 'missing.sqlite') }))
  } finally { rmSync(directory, { recursive: true, force: true }) }
})
