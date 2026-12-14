import React from 'react'
import { X } from 'lucide-react'
import { categoryLabel, budgetOptions } from '../shared/creators/model.mjs'

export default function CreatorFilterChips({ state, language, change, reset }) {
  const en = language === 'en', budget = budgetOptions(language).find(item => item.value === state.budget)
  const chips = [
    state.query && ['query', `${en ? 'Search' : '搜索'}: ${state.query}`, ''],
    state.category && ['category', categoryLabel(state.category, language), ''],
    state.source && ['source', state.source === 'community' ? (en ? 'Amazon public profiles' : 'Amazon 大众红人') : (en ? 'Existing directory' : '原有合作资源'), ''],
    budget && ['budget', `${en ? 'Up to' : '参考价不超过'} ${budget.text}`, ''],
    state.selectedOnly && ['selectedOnly', en ? 'Selected only' : '只看已选', false]
  ].filter(Boolean)
  if (!chips.length) return null
  return <div className="creator-active-filters" aria-label={en ? 'Active filters' : '当前筛选条件'}>
    {chips.map(([key, label, value]) => <button type="button" key={key} onClick={() => change({ [key]: value })}
      aria-label={`${en ? 'Remove filter' : '移除筛选'} ${label}`}><span>{label}</span><X size={13} /></button>)}
    <button type="button" className="creator-chip-reset" onClick={reset}>{en ? 'Clear all' : '清除全部'}</button>
  </div>
}

export function CreatorPageJump({ page, pages, language, change }) {
  const en = language === 'en'
  return <form className="creator-page-jump" onSubmit={event => {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('page')
    change({ page: Math.max(1, Math.min(pages, Number(input.value) || 1)) })
    document.querySelector('.creator-workspace')?.scrollIntoView({ block: 'start' })
  }}><label>{en ? 'Page' : '跳至'} <input key={`${page}:${pages}`} type="number" name="page" min="1" max={pages} defaultValue={page} aria-label={en ? 'Go to page' : '跳转页码'} required /></label>
    <span>/ {pages}</span><button type="submit">{en ? 'Go' : '前往'}</button></form>
}
