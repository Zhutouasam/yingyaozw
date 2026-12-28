import React, { useEffect, useState } from 'react'
import { getLanguage, switchLanguageHref } from '../shared/language.mjs'
import './language-switch.css'

export default function LanguageSwitch({ path = '/' }) {
  const language = getLanguage()
  const [href, setHref] = useState(path)
  useEffect(() => setHref(window.location.href), [])
  return <nav className="language-switch" aria-label={language === 'en' ? 'Language' : 'Language / 语言'}>
    {[['zh', language === 'en' ? 'ZH' : '中文'], ['en', 'EN']].map(([code, label]) =>
      <a key={code} href={switchLanguageHref(href, code)} lang={code === 'zh' ? 'zh-CN' : 'en'}
        onClick={event => { event.currentTarget.href = switchLanguageHref(window.location.href, code) }}
        hrefLang={code === 'zh' ? 'zh-CN' : 'en'} aria-label={code === 'zh' ? (language === 'en' ? 'Switch to Chinese' : '切换为中文') : 'Switch to English'}
        aria-current={language === code ? 'true' : undefined}>{label}</a>)}
  </nav>
}
