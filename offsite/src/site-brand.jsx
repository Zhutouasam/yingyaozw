import { t, languageHref } from '../shared/language.mjs'
import React from 'react'
import './theme.css'

export default function SiteBrand({ className = '', subtitle = 'YINGYAO OFFSITE' }) {
  return (
    <a className={`site-brand ${className}`} href={languageHref("/")} aria-label={t("荧耀站外 · 返回首页")}>
      <span className="site-brand-mark">
        <img src="/assets/yingyao-logo-nav.webp" alt="" width="59" height="42" />
      </span>
      <span className="site-brand-type">
        <strong>{t("荧耀站外")}</strong>
        <small className={subtitle === 'YINGYAO OFFSITE' ? undefined : 'site-brand-caption'}>
          {t(subtitle)}
        </small>
      </span>
    </a>
  )
}
