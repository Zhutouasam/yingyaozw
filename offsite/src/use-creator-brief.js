import { useEffect, useState } from 'react'
import { BRIEF_LIMIT } from '../shared/creators/model.mjs'
const key = 'yingyao-creator-brief-v1'
export default function useCreatorBrief() {
  const [brief, setBrief] = useState(''), [ready, setReady] = useState(false), [failed, setFailed] = useState(false)
  useEffect(() => {
    try { const value = localStorage.getItem(key); if (typeof value === 'string') setBrief(value.slice(0, BRIEF_LIMIT)) }
    catch { setFailed(true) }
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(key, brief) } catch { setFailed(true) }
  }, [brief, ready])
  return [brief, value => setBrief(value.slice(0, BRIEF_LIMIT)), failed]
}
