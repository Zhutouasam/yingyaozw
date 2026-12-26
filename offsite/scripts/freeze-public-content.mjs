import { DatabaseSync, backup } from 'node:sqlite'
import { chmod, copyFile, mkdir, rm, stat } from 'node:fs/promises'
import { constants } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'

// Create the public baseline explicitly once; application restarts never refresh it.
export async function freezePublicContent({ dbPath, publicDbPath }) {
  if (!dbPath || !publicDbPath) throw new Error('请设置 PRICING_DB_PATH 和 PUBLIC_CONTENT_DB_PATH')
  const source = resolve(dbPath), target = resolve(publicDbPath)
  if (source === target) throw new Error('官网内容库必须与后台数据库使用不同文件')
  await stat(source)
  await mkdir(dirname(target), { recursive: true, mode: 0o700 })
  const temporary = `${target}.${randomUUID()}.tmp`
  const db = new DatabaseSync(source, { readOnly: true })
  try {
    if (!db.prepare("SELECT value FROM metadata WHERE key = 'initialized'").get()) throw new Error('后台数据库尚未初始化')
    await backup(db, temporary)
    const snapshot = new DatabaseSync(temporary)
    try {
      snapshot.exec(`PRAGMA journal_mode = DELETE;
        DELETE FROM sessions; DELETE FROM admins; DELETE FROM login_attempts;
        DELETE FROM inquiries; DELETE FROM inquiry_limits; VACUUM;`)
    } finally { snapshot.close() }
    // Never replace an existing baseline, including on a repeated deployment.
    await copyFile(temporary, target, constants.COPYFILE_EXCL)
    await chmod(target, 0o400)
    return target
  } finally {
    db.close()
    await rm(temporary, { force: true })
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  console.log(await freezePublicContent({ dbPath: process.env.PRICING_DB_PATH, publicDbPath: process.env.PUBLIC_CONTENT_DB_PATH }))
}
