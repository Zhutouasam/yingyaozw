import React, { useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { CreatorDialog } from './creator-widgets.jsx'
import { creatorPrice } from '../shared/creators/pricing.mjs'
import { creators, categoryLabel, selectionSummary, shortlistText, BRIEF_LIMIT } from '../shared/creators/model.mjs'
import useCreatorBrief from './use-creator-brief.js'

function InquiryActions({ text, copy, consult, count }) {
  const [notice, setNotice] = useState(''), [fallback, setFallback] = useState(false)
  const copyList = async (contact = false) => {
    try { await navigator.clipboard.writeText(text); setNotice(copy.copied); setFallback(false); if (contact) consult() }
    catch { setNotice(copy.copyError); setFallback(true) }
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a'); link.href = url; link.download = 'yingyao-creator-inquiry.txt'; link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <><div className="creator-detail-actions"><button type="button" className="creator-primary" disabled={!count} onClick={() => copyList(true)}>{copy.copyConsult}<ArrowUpRight size={15} /></button>
    <button type="button" className="creator-plain" disabled={!count} onClick={() => copyList()}>{copy.copy}</button>
    <button type="button" className="creator-plain" disabled={!count} onClick={download}>{copy.download}</button></div>
    <p role="status">{notice}</p>{fallback && <textarea readOnly value={text} aria-label={copy.shortlist} rows={8} onFocus={event => event.target.select()} />}</>
}
export default function CreatorShortlist({ selected, toggle, clear, language, copy, close, consult }) {
  const [brief, setBrief, briefStorageError] = useCreatorBrief(), summary = selectionSummary({ selected, language })
  const text = shortlistText({ selected, language, brief })
  return <CreatorDialog title={`${copy.shortlist} (${selected.length})`} {...{ close, copy }}>
    <p>{copy.shortlistNote}</p>{selected.length ? <>
      <div className="creator-inquiry-total"><span>{summary.starting ? (language === 'en' ? 'Starting-price reference subtotal' : '参考起价小计') : copy.subtotal}</span><strong>{summary.text}</strong>
        {summary.pending > 0 && <small>{summary.pending} {copy.pending}</small>}<p>{copy.summaryNote}</p></div>
      <ul className="creator-shortlist">{creators.filter(record => selected.includes(record.id)).map(record =>
        <li key={record.id}><div><strong>{record.id} · {record.name}</strong>
          <small>{record.categories.map(id => categoryLabel(id, language)).join(' / ')} · {creatorPrice(record, language).text}</small></div>
          <button type="button" onClick={() => toggle(record.id)} aria-label={`${copy.remove} ${record.name}`}><X size={17} /></button></li>)}</ul>
      <label className="creator-brief-label" htmlFor="creator-brief">{copy.brief}</label>
      <textarea id="creator-brief" value={brief} maxLength={BRIEF_LIMIT} rows={3} placeholder={copy.briefHint} onChange={event => setBrief(event.target.value)} />
      <p className="creator-brief-note" role={briefStorageError ? 'status' : undefined}>{briefStorageError ? copy.briefStorageError : copy.briefNote}</p><InquiryActions {...{ text, copy, consult }} count={selected.length} />
      <button type="button" className="creator-plain" onClick={clear}>{copy.clear}</button>
    </> : <p>{copy.emptyList}</p>}
    <button type="button" className="creator-consult" onClick={consult}>{copy.consult}<ArrowUpRight size={16} /></button>
  </CreatorDialog>
}
