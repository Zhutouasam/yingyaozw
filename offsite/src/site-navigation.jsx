import React from 'react'
import { languageHref, t } from '../shared/language.mjs'
import './site-navigation.css'

const links = [
  ['top', '首页', '/'], ['services', '服务', '/#services'], ['quote', '价格表', '/quote'],
  ['creators', '红人库', '/creators'], ['about', '品牌故事', '/#about'], ['cooperation', '如何合作', '/#cooperation']
]
export default function SiteNavigation({ active, className = '' }) {
  return <nav className={`site-navigation ${className}`} aria-label={t('主导航')}>
    {links.map(([id, label, href]) => <a key={id} href={languageHref(href)}
      aria-current={active === id ? 'page' : undefined}>{t(label)}</a>)}
  </nav>
}
