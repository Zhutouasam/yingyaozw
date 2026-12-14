import { sourceFacets } from '../shared/creators/experience.mjs'
import CreatorFilterChips, { CreatorPageJump } from './creator-filter-chips.jsx'
import React from 'react'
import { ArrowUpRight, Bookmark, ChevronDown, Search, SlidersHorizontal } from 'lucide-react'
import { creators, creatorCategories, PAGE_SIZE, MAX_SHORTLIST, budgetOptions } from '../shared/creators/model.mjs'
import { CreatorCard } from './creator-widgets.jsx'

export function CreatorHero({ copy, consult }) {
  return <section className="creator-hero" aria-labelledby="creators-title"><div>
    <span className="creator-kicker"><i />{copy.kicker}</span><h1 id="creators-title">{copy.title.includes('，') ? copy.title.split('，').map((part, index) =>
      <span className="creator-title-part" key={part}>{part}{index === 0 ? '，' : ''}</span>) : copy.title}</h1><p>{copy.intro}</p>
    <button type="button" className="creator-consult" onClick={consult}>{copy.consult}<ArrowUpRight size={16} /></button>
    </div><div className="creator-hero-stat"><strong>{creators.length}<span> / {copy.count}</span></strong>
      <div><b>{creatorCategories.length}</b> {copy.niches}</div><small>{copy.multi}</small></div></section>
}
export function CreatorCategories({ language, copy, state, change }) {
  const choose = category => change({ category })
  const { total, categories } = sourceFacets('')
  return <aside className="creator-categories"><h2><SlidersHorizontal size={15} aria-hidden="true" />{copy.category}</h2>
    <div className="creator-mobile-category"><label htmlFor="creator-category">{copy.category}</label>
      <select id="creator-category" value={state.category} onChange={event => choose(event.target.value)}>
        <option value="">{copy.all} ({total})</option>
        {categories.filter(category => category.count > 0 || category.id === state.category).map(category => <option key={category.id} value={category.id}>{category[language]} ({category.count})</option>)}
      </select></div>
    <nav className="creator-category-list" aria-label={copy.category}>
      <button type="button" aria-pressed={!state.category} onClick={() => choose('')}>{copy.all}<span>{total}</span></button>
      {categories.filter(category => category.count > 0 || category.id === state.category).map(category => <button key={category.id} type="button" aria-pressed={state.category === category.id}
        onClick={() => choose(category.id)}>{category[language]}<span>{category.count}</span></button>)}
    </nav><p>{copy.multi}</p></aside>
}
export function CreatorToolbar({ copy, language, state, change, reset, selected, result, addMany }) {
  return <div className="creator-filter-bar"><label className="creator-search"><Search size={18} aria-hidden="true" />
    <span className="creator-sr-only">{copy.searchLabel}</span><input type="search" placeholder={copy.search} maxLength={120}
      value={state.query} onChange={event => change({ query: event.target.value })} /></label>
    <div className="creator-budget-row"><div className="creator-budget-field"><label htmlFor="creator-budget">{copy.budget}</label>
      <div className="creator-budget-select"><select id="creator-budget" value={state.budget} onChange={event => change({ budget: event.target.value })}>
        <option value="">{copy.anyBudget}</option>{budgetOptions(language).map(option =>
          <option key={option.value} value={option.value}>{option.text} {copy.upTo}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></div></div>
      <button type="button" onClick={() => addMany(result.records.map(record => record.id))}
        disabled={!result.records.some(record => !selected.includes(record.id)) || selected.length >= MAX_SHORTLIST}>{copy.batch}</button></div>
    <div className="creator-results-summary"><span role="status"><strong>{result.total}</strong> {copy.results}</span>
      <div className="creator-filter-controls"><label className="creator-sort"><span className="creator-sr-only">{copy.sort}</span>
        <select value={state.sort} onChange={event => change({ sort: event.target.value })} aria-label={copy.sort}>
          <option value="source">{copy.source}</option><option value="name">{copy.name}</option>
          <option value="price-asc">{copy.priceLow}</option><option value="price-desc">{copy.priceHigh}</option>
        </select><ChevronDown size={14} aria-hidden="true" /></label>
        <label className={`creator-saved-filter ${state.selectedOnly ? 'is-active' : ''}`}>
          <input type="checkbox" checked={state.selectedOnly} onChange={event => change({ selectedOnly: event.target.checked })} />
          <Bookmark size={14} aria-hidden="true" /><span>{copy.saved}</span><b>{selected.length}</b></label>
      </div>
      {(state.query || state.category || state.budget || state.selectedOnly || state.sort !== 'source') && <button className="creator-filter-reset" type="button" onClick={reset}>{copy.reset}</button>}
    </div><CreatorFilterChips {...{ state, language, change, reset }} /></div>
}
export function CreatorResults({ result, language, copy, selected, toggle, onDetail, change, reset, compared, compare }) {
  const { records, total, page, pages } = result
  return <><div className="creator-grid">{records.map(record => <CreatorCard key={record.id} {...{ record, language, copy, selected, toggle, onDetail, compared, compare }} />)}</div>
    {!total && <div className="creator-empty"><h2>{copy.empty}</h2><p>{copy.emptyText}</p><button type="button" onClick={reset}>{copy.reset}</button></div>}
    {total > 0 && <nav className="creator-pagination" aria-label={copy.pagination}>
      <button type="button" disabled={page === 1} onClick={() => { change({ page: page - 1 }); document.querySelector('.creator-workspace')?.scrollIntoView({ block: 'start' }) }}>{copy.prev}</button>
      <CreatorPageJump {...{ page, pages, language, change }} />
      <button type="button" disabled={page === pages} onClick={() => { change({ page: page + 1 }); document.querySelector('.creator-workspace')?.scrollIntoView({ block: 'start' }) }}>{copy.next}</button></nav>}</>
}
