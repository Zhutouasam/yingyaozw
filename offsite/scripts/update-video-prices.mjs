import { openStore } from '../server/store.mjs'
import { existsSync } from 'node:fs'

// 显式指定现有数据库；默认只预览，不创建数据库或修改其他报价。
const [dbPath, mode] = process.argv.slice(2)
if (!dbPath || !existsSync(dbPath) || (mode && mode !== '--apply')) {
  throw new Error('用法：node scripts/update-video-prices.mjs /path/to/existing.sqlite [--apply]')
}
const targets = new Map([
  ['亚马逊影响者视频和 TK 广告视频', '200 起'],
  ['有版权影响者视频', '500']
])
const store = openStore({ dbPath })
try {
  const records = store.adminCatalog().records
  const updates = [...targets].map(([name, price]) => {
    const matches = records.filter(row => row.category_id === 'influencerVideo' && row.name === name && row.status !== 'deleted')
    if (matches.length !== 1) throw new Error(`${name}：应匹配 1 条记录，实际 ${matches.length} 条，停止更新`)
    const record = matches[0]
    if (record.currency !== 'CNY') throw new Error(`${name} 币种不是 CNY，停止更新`)
    return { record, price }
  })
  for (const { record, price } of updates) {
    console.log(`${record.name}：${record.price} → ${price} CNY${mode === '--apply' ? '' : '（预览）'}`)
    if (mode === '--apply' && record.price !== price) store.saveRecord(record.entryId, { ...record, price })
  }
} finally { store.close() }
