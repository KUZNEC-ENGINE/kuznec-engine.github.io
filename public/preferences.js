try {
  if (localStorage.getItem('kuznec-theme') === 'light') document.documentElement.dataset.theme = 'light'
} catch {}

// Run before the header is painted. Prefixed URLs already specify a translation.
function browserLocale() {
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const tag of languages) {
    switch (tag?.toLowerCase().split('-')[0]) {
      case 'ru':
      case 'uk':
      case 'be':
      case 'rue': return 'ru'
      case 'es': return 'es-AR'
      case 'ja': return 'ja'
      case 'en': return 'en'
    }
  }
  return 'en'
}

if (document.documentElement.lang === 'ru' && new URLSearchParams(location.search).get('lang') !== 'ru') {
  const pages = new Map(Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'),
    link => [link.hreflang, link.href]))
  let saved
  try { saved = localStorage.getItem('kuznec-language') } catch {}
  const locale = pages.has(saved) ? saved : browserLocale()
  if (locale !== 'ru' && pages.has(locale)) {
    const url = new URL(pages.get(locale))
    url.search = location.search
    url.hash = location.hash
    location.replace(url.href)
  }
}
