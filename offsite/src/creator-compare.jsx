import React from 'react'
import { X, ArrowRight } from 'lucide-react'
import { MAX_SHORTLIST } from '../shared/creators/model.mjs'
import { comparisonRecords } from '../shared/creators/experience.mjs'
import { creatorPrice } from '../shared/creators/pricing.mjs'
import { CreatorAvatar, CreatorDialog, CreatorTags } from './creator-widgets.jsx'

export default function CreatorCompare({ ids, language, copy, close, remove, addMany, selected, review }) {
  const en = language === 'en', records = comparisonRecords(ids)
  const remaining = MAX_SHORTLIST - selected.length
  const additional = records.filter(record => !selected.includes(record.id)).length
  const fits = additional <= remaining
  return <CreatorDialog title={en ? 'Compare your options' : '比较你的人选'} {...{ close, copy }}>
    <p>{en ? 'Review content fit, reference price and source side by side. Availability and usage rights require confirmation.' : '并排核对内容方向、参考起价与资料来源；排期、样品及授权需进一步确认。'}</p>
    <div className="creator-compare-grid">{records.map(record => <article key={record.id}>
      <div className="creator-compare-heading"><CreatorAvatar {...{ record, language }} />
        <button type="button" className="creator-plain" onClick={() => remove(record.id)} aria-label={`${en ? 'Remove from comparison' : '移出对比'} ${record.name}`}><X size={16} /></button></div>
      <small>{record.id}</small><h3>{record.name}</h3>
      <strong className="creator-compare-price">{creatorPrice(record, language).text}</strong>
      <span className="creator-compare-source">{record.source === 'community' ? (en ? 'Public discovery profile' : '公开发现资料') : (en ? 'Existing directory' : '原有资源目录')}</span>
      <CreatorTags {...{ record, language }} />
      <p>{record.description[language]}</p>
      <button type="button" className="creator-save" disabled={selected.includes(record.id) || remaining === 0} onClick={() => addMany([record.id])}>{selected.includes(record.id) ? copy.selected : copy.add}</button>
    </article>)}</div>
    {!fits && <p role="status">{en ? 'Your shortlist is nearly full. Remove some selections before adding this comparison.' : '意向清单容量不足，请先整理已选人选，再加入本组对比。'}</p>}
    <div className="creator-detail-actions"><button type="button" className="creator-primary" disabled={!fits || records.length === 0} onClick={() => { addMany(ids); review() }}>{en ? 'Shortlist these & continue' : '加入意向并整理需求'}<ArrowRight size={15} /></button></div>
  </CreatorDialog>
}
