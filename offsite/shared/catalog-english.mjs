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
  'Deal站': 'Deal sites', 'PR媒体': 'PR & media',
  'FB群组（一次性帖）': 'Facebook Group — One-time Post',
  'FB群组（质保40单）': 'Facebook Group — 40-order Repost Threshold',
  'Slickdeals 红人帖 L9-L10': 'Slickdeals Influencer Post — L9–L10',
  'L9-L10等级红人帖，要求店铺lifetime feedback FBA店铺>50 FBM店铺>250': 'Post by an L9–L10 Slickdeals influencer. The store must have more than 50 lifetime seller feedback entries for FBA, or more than 250 for FBM.',
  'Slickdeals 红人帖 L2-L4': 'Slickdeals Influencer Post — L2–L4',
  '红人等级L2-L4，随机红人发帖，不可指定 要求：店铺feedback需要50+': 'Post by a randomly assigned L2–L4 influencer; a specific influencer cannot be selected. The store requires at least 50 seller feedback entries.',
  'Slickdeals 红人帖 L5-L8': 'Slickdeals Influencer Post — L5–L8',
  '红人等级L5-L8，随机红人发帖，不可指定': 'Post by a randomly assigned L5–L8 influencer; a specific influencer cannot be selected.',
  'Slickdeals高级红人贴L11': 'Slickdeals Senior Influencer Post — L11'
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
