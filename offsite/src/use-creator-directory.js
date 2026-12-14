import { useCallback, useEffect, useState } from 'react'
import { SHORTLIST_KEY, MAX_SHORTLIST, cleanSelection, directoryState, addSelection } from '../shared/creators/model.mjs'

export function useCreatorSelection() {
  const [selected, setSelected] = useState([]), [ready, setReady] = useState(false), [storageError, setStorageError] = useState(false)
  useEffect(() => {
    try { setSelected(cleanSelection(JSON.parse(localStorage.getItem(SHORTLIST_KEY) || '[]'))) }
    catch { setStorageError(true) }
    setReady(true)
    const sync = event => {
      if (event.key !== SHORTLIST_KEY) return
      try { setSelected(cleanSelection(JSON.parse(event.newValue || '[]'))) } catch { /* 保留当前选择。 */ }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(SHORTLIST_KEY, JSON.stringify(selected)) }
    catch { setStorageError(true) }
  }, [selected, ready])
  const toggle = useCallback(id => setSelected(current => current.includes(id)
    ? current.filter(item => item !== id) : current.length < MAX_SHORTLIST ? [...current, id] : current), [])
  const addMany = useCallback(ids => setSelected(current => addSelection(current, ids)), [])
  return { selected, toggle, addMany, clear: () => setSelected([]), storageError }
}

export function useCreatorFilters() {
  const [state, setState] = useState(() => directoryState()), [ready, setReady] = useState(false)
  useEffect(() => {
    const read = () => setState({ ...directoryState(window.location.search), source: '' })
    read(); setReady(true)
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [])
  useEffect(() => {
    if (!ready) return
    const url = new URL(window.location.href)
    for (const [key, value] of Object.entries({ q: state.query, source: '', category: state.category, budget: state.budget,
      sort: state.sort !== 'source' ? state.sort : '', saved: state.selectedOnly ? '1' : '', page: state.page > 1 ? state.page : '' })) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    history.replaceState(null, '', url.pathname + url.search + url.hash)
  }, [state, ready])
  const change = values => setState(current => ({ ...current, page: 1, ...values }))
  return { state, change, reset: () => setState(directoryState()) }
}
