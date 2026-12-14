import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Bookmark, Check, X } from 'lucide-react'
import { creatorPrice } from '../shared/creators/pricing.mjs'
import { categoryLabel, MAX_SHORTLIST } from '../shared/creators/model.mjs'

export function CreatorAvatar({ record, language = 'zh' }) {
  const [failed, setFailed] = useState(false)
  return <div className="creator-avatar" title={!record.avatar || failed ? (language === 'en' ? 'Verified profile photo unavailable' : '暂未取得可核实头像') : undefined}>{failed || !record.avatar ? <span aria-hidden="true">{record.name.slice(0, 1)}</span>
    : <img src={record.avatar} width="72" height="72" alt="" loading="lazy" onError={() => setFailed(true)} />}</div>
}
export function CreatorTags({ record, language, compact = false }) {
  return <ul className="creator-tags" aria-label={language === 'en' ? 'Content categories' : '内容类目'}>
    {record.categories.slice(0, compact ? 3 : undefined).map(id => <li key={id}>{categoryLabel(id, language)}</li>)}
    {compact && record.categories.length > 3 && <li title={record.categories.slice(3).map(id => categoryLabel(id, language)).join(', ')}>+{record.categories.length - 3}</li>}
  </ul>
}
export function CreatorSelect({ record, selected, toggle, copy, full }) {
  const active = selected.includes(record.id)
  return <button type="button" className={`creator-save ${active ? 'is-selected' : ''}`} aria-pressed={active}
    disabled={full && !active} onClick={() => toggle(record.id)}
    aria-label={`${active ? copy.remove : copy.add} ${record.id} ${record.name}`}>
    {active ? <Check size={15} aria-hidden="true" /> : <Bookmark size={15} aria-hidden="true" />}
    {active ? copy.selected : copy.add}</button>
}
export function CreatorCard({ record, language, copy, selected, toggle, onDetail, compared = [], compare }) {
  return <article className={`creator-card ${selected.includes(record.id) ? 'is-shortlisted' : ''} ${compared.includes(record.id) ? 'is-compared' : ''}`}>
    <div className="creator-card-heading"><CreatorAvatar record={record} language={language} /><div><span className="creator-id">{record.id}</span>
      <h3><button type="button" onClick={() => onDetail(record)}>{record.name}</button></h3></div></div>
    <p className="creator-source-label">{record.source === 'community'
      ? (language === 'en' ? 'Public Amazon discovery profile' : 'Amazon 公开发现资料')
      : (language === 'en' ? 'Existing creator directory' : '原有合作资源目录')}</p>
    <CreatorTags record={record} language={language} compact />
    <p className="creator-description">{record.description[language]}</p>
    {record.methods?.length > 0 && <p className="creator-methods">{record.methods.map(method => method[language]).join(' / ')}</p>}
    <div className="creator-card-price"><span>{copy.reference}</span><strong>{creatorPrice(record, language).text}</strong>
      <small>{creatorPrice(record, language).value !== null ? creatorPrice(record, language).currency : ''}</small></div>
    <div className="creator-card-actions"><button type="button" className="creator-profile" onClick={() => onDetail(record)}
      aria-label={`${copy.profile} ${record.name}`}>{copy.profile}<ArrowUpRight size={14} aria-hidden="true" /></button>
      <CreatorSelect {...{ record, selected, toggle, copy }} full={selected.length >= MAX_SHORTLIST} /></div>
    {compare && <button type="button" className="creator-compare-toggle" aria-pressed={compared.includes(record.id)}
      disabled={!compared.includes(record.id) && compared.length >= 3} onClick={() => compare(record.id)}>
      {compared.includes(record.id) ? <Check size={14} /> : <PlusCompare />} {language === 'en' ? 'Compare' : '加入对比'}</button>}
  </article>
}
function PlusCompare() { return <span aria-hidden="true">+</span> }
export function CreatorDialog({ title, close, copy, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current, opener = document.activeElement, overflow = document.body.style.overflow
    dialog.showModal(); document.body.style.overflow = 'hidden'
    return () => { dialog.close(); document.body.style.overflow = overflow; if (opener?.isConnected) opener.focus({ preventScroll: true }) }
  }, [])
  return <dialog ref={ref} className="creator-dialog" aria-labelledby="creator-dialog-title"
    onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget) close() }}>
    <div className="creator-dialog-inner"><header><h2 id="creator-dialog-title">{title}</h2>
      <button type="button" aria-label={copy.close} onClick={close}><X size={20} aria-hidden="true" /></button></header>{children}</div>
  </dialog>
}
export function CreatorDetail({ record, language, copy, selected, toggle, close, consult }) {
  return <CreatorDialog title={record.name} {...{ close, copy }}>
    <div className="creator-detail-identity"><CreatorAvatar record={record} language={language} /><span className="creator-id">{record.id}</span></div>
    <CreatorTags {...{ record, language }} /><h3>{copy.detailTitle}</h3><p>{record.description[language]}</p>
    <p className="creator-detail-note">{record.source === 'community' ? (language === 'en' ? 'Public-source discovery only. Public discovery profile. The displayed starting price is set by Yingyao; confirm scope, usage rights and availability.' : '公开发现资料；起价由荧耀设定，具体合作范围、素材授权与可用排期需确认。') : copy.detailNote}</p>
    {language === 'zh' && record.biography && <section><h3>原始英文简介（已移除联系信息）</h3><p>{record.biography}</p></section>}
    {record.methods?.length > 0 && <p>{record.methods.map(method => method[language]).join(' / ')}</p>}<div className="creator-card-price"><span>{copy.reference}</span><strong>{creatorPrice(record, language).text}</strong></div>
    <div className="creator-detail-actions"><CreatorSelect {...{ record, selected, toggle, copy }} full={selected.length >= MAX_SHORTLIST} />
      <button type="button" className="creator-primary" onClick={consult}>{copy.consult}<ArrowUpRight size={15} /></button></div>
  </CreatorDialog>
}
