import names from './catalog-en/names.mjs'
import fields from './catalog-en/fields.mjs'
import descriptionsOne from './catalog-en/descriptions-1.mjs'
import descriptionsTwo from './catalog-en/descriptions-2.mjs'
import descriptionsThree from './catalog-en/descriptions-3.mjs'
import { t } from './language.mjs'

const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim()
const normalizedMap = input => Object.fromEntries(Object.entries(input).map(([key, value]) => [normalize(key), value]))
const translations = normalizedMap({ ...names, ...fields, ...descriptionsOne, ...descriptionsTwo, ...descriptionsThree,
  AMZ: 'Amazon', TK: 'TikTok', INS: 'Instagram', 'AMZ/TK': 'Amazon / TikTok',
  'AMZ/Walmart': 'Amazon / Walmart', 'FB': 'Facebook', 'TG': 'Telegram',
  'Deal站': 'Deal sites', 'PR媒体': 'PR & media'
})
const containsChinese = value => /[\u3400-\u9fff]/.test(value)

export function catalogEnglish(value, fallback = 'Details available on request') {
  const original = normalize(value)
  if (!original) return ''
  if (Object.hasOwn(translations, original)) return translations[original]
  const common = t(original, 'en')
  if (!containsChinese(common)) return common
  return fallback
}

export function englishCatalogRecord(record) {
  return { ...record,
    name: catalogEnglish(record.name, 'Service ' + record.id),
    category: catalogEnglish(record.category),
    form: catalogEnglish(record.form),
    platform: catalogEnglish(record.platform),
    time: catalogEnglish(record.time),
    traffic: catalogEnglish(record.traffic),
    desc: catalogEnglish(record.desc, 'Request the current service brief before booking. Pricing, eligibility and deliverables require confirmation.')
  }
}

export function catalogTranslationMissing(value) {
  const key = normalize(value)
  return containsChinese(key) && !Object.hasOwn(translations, key) && containsChinese(t(key, 'en'))
}
