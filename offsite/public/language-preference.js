// 静态服务页与问答页也复用语言偏好，不依赖 React 或第三方请求。
try {
  const url = new URL(location.href)
  const requested = url.searchParams.get('lang')
  if (requested === 'en' || requested === 'zh') {
    localStorage.setItem('yingyao-language', requested)
  } else if (localStorage.getItem('yingyao-language') === 'en') {
    url.searchParams.set('lang', 'en')
    location.replace(url.pathname + url.search + url.hash)
  }
} catch { /* 存储被禁用时，URL 中的语言仍然生效。 */ }
