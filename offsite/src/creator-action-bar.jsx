import React from 'react'
import { X, ArrowRight } from 'lucide-react'

export function CreatorActionBar({ ids, selected, language, onCompare, onList, clear }) {
  const en = language === 'en'
  if (!ids.length && !selected.length) return null
  return <aside className="creator-action-bar" aria-label={en ? 'Selection actions' : '选人操作'}>
    <div><strong>{en ? 'Your selection' : '已选工作台'}</strong>
      <small>{en ? 'Compare first. Shortlist when ready.' : '先比较适配度，再整理合作需求。'}</small></div>
    <div className="creator-action-buttons">{ids.length > 0 && <>
      <button type="button" onClick={onCompare}>{en ? 'Compare' : '对比'} <b>{ids.length}/3</b></button>
      <button type="button" className="creator-action-clear" onClick={clear} aria-label={en ? 'Clear comparison' : '清空对比'}><X size={16} /></button>
    </>}
      <button type="button" className="creator-primary" onClick={onList}>{en ? 'Review shortlist' : '整理意向'} ({selected.length})<ArrowRight size={15} /></button>
    </div>
  </aside>
}

