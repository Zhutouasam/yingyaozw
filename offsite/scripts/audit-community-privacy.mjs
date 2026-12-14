import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const source = process.argv[2]
if (!source) throw new Error('Specify the private source JSON outside the repository')
const original = JSON.parse(await readFile(source, 'utf8'))
const contacts = original.influencers.map(record => String(record.email || '').toLowerCase()).filter(Boolean)
const root = resolve(import.meta.dirname, '..')
async function scan(directory) {
  const files = await readdir(directory, { withFileTypes: true })
  let checked = 0
  for (const file of files) {
    const path = resolve(directory, file.name)
    if (file.isDirectory()) checked += await scan(path)
    else if (/\.(?:js|mjs|json|html|md)$/.test(file.name)) {
      const body = (await readFile(path, 'utf8')).toLowerCase()
      if (contacts.some(contact => body.includes(contact))) throw new Error('Private source contact found in ' + path)
      checked++
    }
  }
  return checked
}
const count = await scan(resolve(root, 'dist'))
const publicProfiles = await readFile(resolve(root, 'shared/creators/community.json'), 'utf8')
if (contacts.some(contact => publicProfiles.toLowerCase().includes(contact))) throw new Error('Contact in public profiles')
console.log(`PASS: ${contacts.length} source contacts absent from ${count} build text files and public profiles`)
