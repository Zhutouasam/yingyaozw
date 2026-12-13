import { homeTitle, homeDescription } from '../shared/public-content.mjs'
import './theme.css'
import './entry.css'
import { getLanguage, t, switchLanguageHref } from '../shared/language.mjs'

// URL 优先，存储不可用时仍可通过链接切换语言。
if (!location.pathname.startsWith('/admin')) {
  const requested = new URLSearchParams(location.search).get('lang')
  try {
    if (requested === 'zh' || requested === 'en') localStorage.setItem('yingyao-language', requested)
    else if (localStorage.getItem('yingyao-language') === 'en') {
      location.replace(switchLanguageHref(location.href, 'en'))
      await new Promise(() => {})
    }
  } catch { /* URL 在隐私模式下也保持可用。 */ }
  document.documentElement.lang = getLanguage() === 'en' ? 'en' : 'zh-CN'
}

const root = document.getElementById('root')
const status = (message, retry = false, notFound = false) => {
  const section = document.createElement('main')
  section.className = 'startup-status'
  section.setAttribute('role', 'status')
  const logo = document.createElement('img')
  logo.src = '/assets/yingyao-logo-nav.jpg'
  logo.alt = t('荧耀站外')
  const text = document.createElement('p')
  text.textContent = t(message)
  section.append(logo, text)
  if (notFound) {
    const title = document.createElement('h1')
    title.textContent = t('页面未找到')
    section.insertBefore(title, text)
  }
  if (retry || notFound) {
    const actions = document.createElement('div')
    actions.className = 'startup-actions'
    if (retry) {
      const button = document.createElement('button')
      button.textContent = t('重新加载')
      button.onclick = () => location.reload()
      actions.append(button)
    }
    const home = document.createElement('a')
    home.href = '/'
    home.textContent = t('返回首页')
    actions.append(home)
    section.append(actions)
  }
  root.replaceChildren(section)
}
if (!root.querySelector('.home-shell, .public-page, .creator-shell') && !root[Symbol.for('yingyao.react-root')]) status('正在加载…')
const descriptions = {
  home: homeDescription,
  quote: '荧耀站外全球渠道报价中心，查询推广渠道、参考报价、合作要求与交付时效。',
  admin: '荧耀站外报价内容管理后台。'
}
if (location.pathname === '/' && location.hash === '#catalog') {
  location.replace(`/quote${location.hash}`)
} else if (location.pathname === '/admin' || location.pathname === '/admin/') {
  document.title = '荧耀站外 · 报价管理后台'
  document.querySelector('meta[name="description"]').content = descriptions.admin
  import('./admin.jsx').catch(() => status('管理页面暂时无法加载，请重试。', true))
} else if (location.pathname === '/creators' || location.pathname === '/creators/') {
  import('./creator-entry.jsx').catch(() => status(getLanguage() === 'en' ? 'This page could not be loaded. Please retry.' : '页面暂时无法加载，请重试。', true))
} else if (location.pathname === '/quote' || location.pathname === '/quote/') {
  document.title = t('荧耀站外｜跨境电商推广渠道与报价')
  document.querySelector('meta[name="description"]').content = t(descriptions.quote)
  fetch('/api/catalog', { cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) throw new Error('Catalog unavailable')
      window.SNOW123_PRICING = await response.json()
      await import('./catalog.jsx')
    })
    .catch(() => {
      if (root.querySelector('.public-page')) {
        const notice = document.createElement('p')
        notice.setAttribute('role', 'status')
        notice.textContent = t('实时报价暂时无法连接，请稍后刷新；下方服务说明仍可查看。')
        root.prepend(notice)
      } else status('报价服务暂时无法连接，请稍后重试。', true)
    })
} else if (location.pathname === '/') {
  document.title = t(homeTitle)
  document.querySelector('meta[name="description"]').content = t(descriptions.home)
  import('./home-entry.jsx').catch(() => {
    if (!root.querySelector('.home-shell, .public-page, .creator-shell')) status('主页暂时无法加载，请重试。', true)
  })
} else {
  document.title = t('页面未找到 · 荧耀站外')
  status('这个页面不存在，请返回网站首页。', false, true)
}
