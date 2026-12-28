import React from 'react'
import { getLanguage, languageHref, t } from '../shared/language.mjs'
import { identity } from '../shared/site-identity.mjs'
import { servicePages, servicePath } from '../shared/public-content.mjs'
export default function SiteFooterContent() {
  const english = getLanguage() === 'en'
  return <div className="site-entity-footer">
    <p>{english ? identity.statementEn : identity.statement}</p>
    <nav aria-label={english ? 'Core pages' : '核心页面'}>
      <a href={languageHref('/')}>{english ? 'Home' : '首页'}</a>{' · '}
      {servicePages.map(page => <React.Fragment key={page.slug}><a href={languageHref(servicePath(page))}>{t(page.title)}</a>{' · '}</React.Fragment>)}
      <a href={languageHref('/quote/')}>{english ? 'Channels and pricing' : '渠道报价'}</a>{' · '}
      <a href={languageHref('/creators/')}>{english ? 'Creator directory' : '红人资源库'}</a>{' · '}
      <a href={languageHref('/buyer-qa/')}>{english ? 'Buyer FAQ' : '买家问答'}</a>
    </nav>
    <p><a href={`mailto:${identity.email}`}>{identity.email}</a>{' · WeChat: '}{identity.wechat}</p>
    {english && <p lang="zh-CN">{identity.company} · {identity.brand}</p>}
    <p><a href={languageHref(identity.contactPath)}>{english ? 'Contact: business enquiries via WeChat' : '联系方式：微信合作咨询'}</a></p>
  </div>
}
