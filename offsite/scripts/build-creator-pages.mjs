import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { decorateDocument, resolveOrigin } from '../shared/public-document.mjs'
import { englishDocument, languageAlternates } from '../shared/english-document.mjs'
import { creators, creatorCategories } from '../shared/creators/model.mjs'
import { creatorPrice } from '../shared/creators/pricing.mjs'
import { creatorCopy } from '../shared/creators/copy.mjs'

export async function buildCreatorPages({ root, manifest, renderCreators }) {
  const dist = resolve(root, 'dist'), origin = resolveOrigin(process.env.PUBLIC_ORIGIN)
  const base = await readFile(resolve(dist, 'index.html'), 'utf8'), styles = new Set(), visited = new Set()
  const visit = key => {
    if (visited.has(key)) return
    visited.add(key)
    const chunk = manifest[key]
    if (!chunk) return
    for (const file of chunk.css || []) styles.add(file)
    for (const dependency of chunk.imports || []) visit(dependency)
  }
  visit('src/creator-entry.jsx')
  const critical = [...styles].map(file => `<link rel="stylesheet" href="/${file}">`).join('\n')
  for (const language of ['zh', 'en']) {
    const copy = creatorCopy[language]
    let html = base.replace('<div id="root"></div>', `<div id="root">${renderCreators(language)}</div>`)
      .replace('</head>', critical + '\n</head>')
    const metadata = { origin, path: '/creators', title: copy.titleTag, description: copy.description }
    html = decorateDocument(html, metadata).replace(origin + '/creatorsindex.md', origin + (language === 'en' ? '/creators.en.md' : '/creators.md'))
    if (language === 'en') html = englishDocument(html, metadata)
    await writeFile(resolve(dist, language === 'en' ? 'creators.en.html' : 'creators.html'), languageAlternates(html, origin, '/creators'))
  }
  for (const language of ['zh', 'en']) {
    const copy = creatorCopy[language]
    const entries = creators.map(record => `## ${record.id} · ${record.name}\n\n${record.categories.map(id => creatorCategories.find(category => category.id === id)[language]).join(' / ')}\n\n${record.description[language]}\n\n${copy.reference}: ${creatorPrice(record, language).text}`)
    await writeFile(resolve(dist, language === 'en' ? 'creators.en.md' : 'creators.md'), `# ${copy.titleTag}\n\n${copy.description}\n\n${copy.disclaimer}\n\n${entries.join('\n\n') }\n`)
  }
  console.log('Creator directory prerendered: Chinese and English')
}
