import { servicePages, servicePath } from './public-content.mjs'

export const publicRoutes = () => [
  { path: '/', file: 'home.html' },
  { path: '/quote/', file: 'quote.html' },
  { path: '/creators/', file: 'creators.html' },
  { path: '/buyer-qa/', file: 'buyer-qa/index.html' },
  ...servicePages.map(page => ({ path: servicePath(page), file: `services/${page.slug}/index.html` }))
]
export function canonicalPagePath(pathname) {
  if (pathname === '/index.html') return '/'
  const alias = publicRoutes().find(route => '/' + route.file === pathname || '/' + route.file.replace(/\.html$/, '.en.html') === pathname)
  if (alias) return alias.path
  const bare = pathname.replace(/\/+$/, '') || '/'
  return publicRoutes().find(route => (route.path.replace(/\/$/, '') || '/') === bare)?.path || pathname
}
export function canonicalHref(href) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const url = new URL(href, 'https://www.yingyaozw.com')
  const englishAlias = publicRoutes().some(route => '/' + route.file.replace(/\.html$/, '.en.html') === url.pathname)
  url.pathname = canonicalPagePath(url.pathname)
  if (englishAlias) url.searchParams.set('lang', 'en')
  if (url.searchParams.has('lang') && url.searchParams.get('lang') !== 'en') url.searchParams.delete('lang')
  return url.pathname + url.search + url.hash
}
