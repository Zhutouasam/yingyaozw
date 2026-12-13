import React from 'react'
import { mountApp } from './mount-app.jsx'
import { creatorCopy } from '../shared/creators/copy.mjs'
import { getLanguage } from '../shared/language.mjs'
import CreatorDirectory from './creator-directory.jsx'
const copy = creatorCopy[getLanguage()]
document.title = copy.titleTag
document.querySelector('meta[name="description"]').content = copy.description
const root = document.getElementById('root')
mountApp(<CreatorDirectory />, { hydrate: !!root.querySelector('.creator-shell') })
