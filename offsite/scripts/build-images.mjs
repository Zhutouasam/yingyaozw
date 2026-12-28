import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
export async function buildImages(root) {
  const originals = []
  async function walk(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) await walk(path)
      else if (/\.(jpe?g|png)$/i.test(entry.name) && !/qr/i.test(entry.name)) originals.push(path)
    }
  }
  await walk(resolve(root, 'public/assets'))
  let input = 0, output = 0, sharp
  for (const path of originals) {
    const target = path.slice(0, -extname(path).length) + '.webp', source = await stat(path)
    let fresh = false
    try { fresh = (await stat(target)).mtimeMs >= source.mtimeMs } catch (e) { if (e.code !== 'ENOENT') throw e }
    if (!fresh) {
      sharp ||= (await import('sharp')).default
      await writeFile(target, await sharp(await readFile(path)).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer())
    }
    input += source.size; output += (await stat(target)).size
  }
  await writeFile(resolve(root, 'image-optimization.json'), JSON.stringify({ count: originals.length, inputBytes: input, webpBytes: output }, null, 2))
}
