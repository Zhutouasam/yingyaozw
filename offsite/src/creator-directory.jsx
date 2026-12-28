import { toggleComparison } from '../shared/creators/experience.mjs'
import { CreatorActionBar } from './creator-action-bar.jsx'
import SiteFooterContent from './site-footer.jsx'
import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Bookmark, ArrowUpRight } from 'lucide-react'
import { getLanguage, languageHref } from '../shared/language.mjs'
import { creatorCopy } from '../shared/creators/copy.mjs'
import { directoryResults, MAX_SHORTLIST } from '../shared/creators/model.mjs'
import SiteNavigation from './site-navigation.jsx'
import SiteBrand from './site-brand.jsx'
import LanguageSwitch from './language-switch.jsx'
import WechatDialog from './wechat-dialog.jsx'
import { useCreatorFilters, useCreatorSelection } from './use-creator-directory.js'
import { CreatorDetail } from './creator-widgets.jsx'
import { CreatorHero, CreatorCategories, CreatorToolbar, CreatorResults } from './creator-sections.jsx'
import './creator-directory.css'
import './creator-controls.css'
import './creator-experience.css'

const CreatorCompare = lazy(() => import('./creator-compare.jsx'))
const CreatorShortlist = lazy(() => import('./creator-shortlist.jsx'))

function CreatorHeader({ copy, selected, openList }) {
  return <header className="creator-header"><div className="creator-container"><SiteBrand />
    <SiteNavigation active="creators" className="creator-site-nav" />
    <div className="creator-header-actions"><LanguageSwitch path="/creators/" /><button type="button" className="creator-shortlist-button" onClick={openList}
      aria-label={`${copy.list} (${selected.length})`}><Bookmark size={16} aria-hidden="true" /><span>{copy.shortlist}</span><b>{selected.length}</b></button></div>
  </div></header>
}
export default function CreatorDirectory() {
  const language = getLanguage(), copy = creatorCopy[language]
  const { state, change, reset } = useCreatorFilters(), { selected, toggle, addMany, clear, storageError } = useCreatorSelection()
  const [compared, setCompared] = useState([]), [compareOpen, setCompareOpen] = useState(false)
  const compare = id => setCompared(current => toggleComparison(current, id))
  const [detail, setDetail] = useState(null), [list, setList] = useState(false), [wechat, setWechat] = useState(false)
  const selectionFilter = state.selectedOnly ? selected : null
  const result = useMemo(() => directoryResults({ state, language, selected: selectionFilter || [] }), [state, language, selectionFilter])
  useEffect(() => { if (state.page !== result.page) change({ page: result.page }) }, [state.page, result.page])
  useEffect(() => { if (!compared.length && compareOpen) setCompareOpen(false) }, [compared.length, compareOpen])
  const consult = () => { setDetail(null); setList(false); setWechat(true) }
  return <div className="creator-shell"><a className="creator-skip" href="#creator-main">{language === 'en' ? 'Skip to creators' : '跳转到红人目录'}</a>
    <CreatorHeader {...{ copy, selected }} openList={() => setList(true)} />
    <main id="creator-main" className="creator-container"><CreatorHero {...{ copy, consult }} />
      <div className="creator-workspace"><CreatorCategories {...{ language, copy, state, change }} />
        <section className="creator-results" aria-label={copy.nav}><CreatorToolbar {...{ copy, language, state, change, reset, selected, result, addMany }} />
          {storageError && <p className="creator-notice" role="status">{copy.storage}</p>}
          {selected.length >= MAX_SHORTLIST && <p className="creator-notice" role="status">{copy.limit}</p>}
          <CreatorResults {...{ result, language, copy, selected, toggle, change, reset, compared, compare }} onDetail={setDetail} />
          <p className="creator-directory-note">{copy.disclaimer}</p></section></div>
      <section className="creator-bottom-cta"><div><h2>{copy.shortlist}</h2><p>{copy.note}</p></div>
        <button type="button" className="creator-primary" onClick={() => setList(true)}>{copy.list} ({selected.length})<ArrowUpRight size={16} /></button></section>
    </main><footer className="creator-footer creator-container"><SiteBrand /><p>{copy.footer}</p><a href={languageHref('/quote')}>{copy.pricing}<ArrowUpRight size={14} /></a><SiteFooterContent /></footer>
    <CreatorActionBar ids={compared} {...{ selected, language }} onCompare={() => setCompareOpen(true)} onList={() => setList(true)} clear={() => setCompared([])} />
    {detail && <CreatorDetail record={detail} {...{ language, copy, selected, toggle, consult }} close={() => setDetail(null)} />}
    {list && <Suspense fallback={null}><CreatorShortlist {...{ selected, toggle, clear, language, copy, consult }} close={() => setList(false)} /></Suspense>}
    {compareOpen && <Suspense fallback={<p role="status">{language === 'en' ? 'Loading comparison…' : '正在打开对比…'}</p>}><CreatorCompare ids={compared} {...{ language, copy, selected, addMany }} close={() => setCompareOpen(false)} remove={compare} review={() => { setCompareOpen(false); setList(true) }} /></Suspense>}
    {wechat && <WechatDialog onClose={() => setWechat(false)} />}</div>
}
