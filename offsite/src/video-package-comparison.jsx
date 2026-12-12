import React from 'react'
import './video-package-comparison.css'

const plans = {
  1098: { label: 'Single-order starting price', title: 'Amazon Influencer & TikTok Videos',
    detail: 'Review available creator options before booking.', note: 'Confirm video length, publication and delivery.' },
  1099: { label: '20-order prepaid package', title: 'Standard Creator Video',
    detail: 'For multiple product-video orders under an agreed standard brief.', note: 'Confirm the brief, revisions and delivery schedule.' },
  1100: { label: '20-order prepaid package', title: 'Upgraded Creator Video',
    detail: 'For orders requiring the agreed upgraded service scope.', note: 'Request the scope difference before choosing this tier.' },
  1109: { label: 'Production + agreed usage rights', title: 'Creator Video with Usage Rights',
    detail: 'Original video file available; selected talent and scenes may be requested.', note: 'Confirm paid-ad, editing, platform and term rights.' }
}

export default function VideoPackageComparison({ channels, onDetail, onAdd }) {
  const videos = channels.filter(item => item.tab === 'influencerVideo')
  if (!videos.length) return null
  return <section className="video-comparison container" aria-labelledby="video-compare-title">
    <header><div><span className="eyebrow">COMPARE VIDEO OPTIONS</span>
      <h2 id="video-compare-title">Choose the scope before the package</h2></div>
      <p>{videos.length} available options. A package price does not automatically include creator-account posting or paid-ad rights.</p></header>
    <div className="video-comparison-grid">{videos.map(item => {
      const plan = plans[item.id.split(':').at(-1)] || { label: 'Creator video service', title: item.name,
        detail: item.desc, note: 'Confirm the service brief and delivery schedule.' }
      return <article key={item.id}>
        <span className="eyebrow">{plan.label}</span><h3>{plan.title}</h3>
        <strong className="video-comparison-price">{item.priceText}</strong>
        <p>{plan.detail}</p><p className="video-comparison-note">{plan.note}</p>
        <footer><button className="text-button" onClick={() => onDetail(item)}>View scope</button>
          <button className="text-button" onClick={() => onAdd(item)}>Add to inquiry</button></footer>
      </article>
    })}</div>
  </section>
}
