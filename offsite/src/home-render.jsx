import React from 'react'
import { renderToString } from 'react-dom/server'
import Home from './home.jsx'
import CreatorDirectory from './creator-directory.jsx'
import { setRenderLanguage } from '../shared/language.mjs'

export function renderHome(language = 'zh') {
  setRenderLanguage(language)
  try { return renderToString(<Home/>) }
  finally { setRenderLanguage('zh') }
}

export function renderCreators(language = 'zh') {
  setRenderLanguage(language)
  try { return renderToString(<CreatorDirectory />) }
  finally { setRenderLanguage('zh') }
}
