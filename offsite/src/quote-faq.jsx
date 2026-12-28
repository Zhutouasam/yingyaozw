import React from 'react'
import { quoteFaqs } from '../shared/public-content.mjs'
import { t } from '../shared/language.mjs'
export default function QuoteFaq() {
  return <section className="container quote-faq">{quoteFaqs.map(([question, answer]) => <article key={question}><h2>{t(question)}</h2><p>{t(answer)}</p></article>)}</section>
}
