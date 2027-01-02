// Shared by the reaction count and the interactive benchmark table.
const articleNumbers = new Intl.NumberFormat('en-US', {maximumFractionDigits:4})
function formatArticleNumber(value) {
  return articleNumbers.format(value).replaceAll(',', '\u200a')
}

// Tokenize the rendered text, keeping whitespace and escaped HTML as text.
(() => {
  // U+200A permits line breaks. Keep each grouped number on one line.
  const prose = document.createTreeWalker(document.querySelector('.reading'), NodeFilter.SHOW_TEXT)
  const grouped = []
  while (prose.nextNode()) {
    const node = prose.currentNode
    if (node.data.includes('\u200a') && !node.parentElement.closest('pre,code')) grouped.push(node)
  }
  for (const node of grouped) {
    const parts = node.data.split(/(\d{1,3}(?:\u200a\d{3})+(?:\.\d+)?)/)
    node.replaceWith(...parts.map((part, index) => {
      if (index % 2 === 0) return part
      const span = document.createElement('span')
      span.className = 'number'
      span.textContent = part
      return span
    }))
  }

  const keywords = new Set((
    'let var const fn iterator struct enum interface test panics implements extends import ' +
    'pub export packed indirect unsafe if else match for in break continue return try lock ' +
    'as become unreachable mut own panic debug_print taskgroup spawn hold yield type'
  ).split(' '))

  const patterns = {
    kon: /(?<comment>\/\/[^\n]*)|(?<string>"(?:\\.|[^"\\])*")|(?<key>[a-zA-Z_]\w*(?=\s*:))|(?<literal>\b(?:true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(?<type>[a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)*)/g,
    kova: /(?<comment>\/\/[^\n]*)|(?<string>r?"""[\s\S]*?"""|r##"[\s\S]*?"##|r#"[\s\S]*?"#|r?"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?<literal>\b(?:true|false|null)\b|0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?[\d_]+)?(?:ns|us|ms|min|s|h)?)|(?<word>[a-zA-Z_]\w*)|(?<operator>[-=+%!&|<>~^*/?.:]+)/g,
    sh: /(?<comment>#[^\n]*)|(?<string>"(?:\\.|[^"\\])*"|'[^']*')|(?<command>^[\t ]*[\w./-]+)|(?<option>--?[\w-]+)|(?<variable>\$\w+)|(?<operator>[=|&<>;]+)|(?<argument>[^\s"'=|&<>;]+)/gm,
    toml: /(?<comment>#[^\n]*)|(?<string>"(?:\\.|[^"\\])*"|'[^']*')|(?<section>^[\t ]*\[.+\])|(?<key>[\w.-]+(?=\s*=))|(?<literal>\b(?:true|false)\b|[+-]?\d[\d_]*(?:\.\d+)?)/gm
  }

  function kovaWord(word, rest) {
    if (keywords.has(word)) return 'keyword'
    if (/^(?:[iu](?:8|16|32|64|size)|f32|f64|bool|[A-Z]\w*)$/.test(word)) return 'type'
    return /^\s*\(/.test(rest) ? 'call' : 'variable'
  }

  function highlight(code, pattern) {
    const text = code.textContent
    const result = document.createDocumentFragment()
    let offset = 0
    for (const match of text.matchAll(pattern)) {
      if (match.index > offset) result.append(text.slice(offset, match.index))
      offset = match.index + match[0].length
      let kind = Object.keys(match.groups).find(key => match.groups[key] !== undefined)
      if (kind === 'word') kind = kovaWord(match[0], text.slice(offset))
      const token = document.createElement('span')
      token.className = 'syntax-' + kind
      token.textContent = match[0]
      result.append(token)
    }
    result.append(text.slice(offset))
    code.replaceChildren(result)
  }

  for (const [language, pattern] of Object.entries(patterns)) {
    for (const code of document.querySelectorAll('.reading code.language-' + language)) {
      highlight(code, pattern)
    }
  }

  const names = {kon:'KON', kova:'Kova', sh:'Shell', toml:'TOML'}
  const [copy, copied, failed] = {
    ru: ['Скопировать код', 'Скопировано', 'Не удалось скопировать'],
    en: ['Copy code', 'Copied', 'Could not copy'],
    ja: ['コードをコピー', 'コピーしました', 'コピーできませんでした'],
    'es-AR': ['Copiar código', 'Copiado', 'No se pudo copiar']
  }[document.documentElement.lang]
  const template = document.getElementById('code-toolbar')
  for (const code of document.querySelectorAll('.reading pre > code')) {
    const pre = code.parentElement
    const block = document.createElement('div')
    block.className = 'code-block'
    const bar = template.content.firstElementChild.cloneNode(true)
    const language = code.className.match(/\blanguage-([^\s]+)/)?.[1]
    bar.querySelector('.code-language').textContent = names[language] || language || ''
    const button = bar.querySelector('button')
    const status = bar.querySelector('[role=status]')
    button.title = copy
    button.setAttribute('aria-label', copy)
    let timer
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent)
        button.classList.add('copied')
        status.textContent = copied
      } catch {
        button.classList.remove('copied')
        status.textContent = failed
        window.getSelection().selectAllChildren(code)
      }
      clearTimeout(timer)
      timer = setTimeout(() => {
        button.classList.remove('copied')
        status.textContent = ''
      }, 2000)
    })
    pre.before(block)
    block.append(bar, pre)
  }

  // Inline code has no language tag. Leave filenames and diagnostic messages alone.
  for (const code of document.querySelectorAll('.reading :not(pre) > code:not([class])')) {
    const text = code.textContent
    if (/^kova\s/.test(text)) highlight(code, patterns.sh)
    else if (/^--[\w-]+$/.test(text)) code.classList.add('syntax-option')
    else if (/::|->|\(|^(?:import|export) /.test(text) || keywords.has(text) || kovaWord(text, '') === 'type') {
      highlight(code, patterns.kova)
    }
  }
  setupActions(document.querySelector('.article-actions'))

  function setupActions(actions) {
    const [likeLabel, shareLabel, linkCopied, linkLabel, retry, limited] = {
      ru: ['Нравится', 'Поделиться', 'Ссылка скопирована', 'Ссылка на статью', 'Не удалось загрузить лайки. Попробуйте ещё раз.', 'Подождите минуту и попробуйте ещё раз.'],
      en: ['Like', 'Share', 'Link copied', 'Article link', 'Could not load likes. Try again.', 'Wait a minute and try again.'],
      ja: ['いいね', '共有', 'リンクをコピーしました', '記事のリンク', 'いいねの件数を取得できませんでした。もう一度お試しください。', '1分ほど待ってからもう一度お試しください。'],
      'es-AR': ['Me gusta', 'Compartir', 'Enlace copiado', 'Enlace al artículo', 'No se pudieron cargar los Me gusta. Volvé a intentarlo.', 'Esperá un minuto y volvé a intentarlo.']
    }[document.documentElement.lang]
    const share = actions.querySelector('.share')
    const like = actions.querySelector('.like')
    const count = like.querySelector('span')
    const status = actions.querySelector('[role=status]')
    const link = actions.querySelector('input')
    // Unlike the other translations, Russian has no language prefix.
    const url = location.origin + location.pathname + (document.documentElement.lang === 'ru' ? '?lang=ru' : '')
    let timer
    function message(text) {
      clearTimeout(timer)
      status.textContent = text
      timer = setTimeout(() => { status.textContent = '' }, 3500)
    }

    share.querySelector('span').textContent = shareLabel
    link.setAttribute('aria-label', linkLabel)
    link.value = url
    share.onclick = async () => {
      link.hidden = true
      status.textContent = ''
      try {
        await navigator.clipboard.writeText(url)
        message(linkCopied)
      } catch {
        link.hidden = false
        link.focus()
        link.select()
      }
    }
    actions.hidden = false

    const api = {
      'http://127.0.0.1:3030': 'http://127.0.0.1:8787',
      'https://kuznec-engine.github.io': 'https://kuznec-likes.usbashka.workers.dev'
    }[location.origin]
    if (!api) return
    const slug = location.pathname.split('/').filter(Boolean).at(-1)
    const key = 'kuznec-like:' + slug
    like.title = likeLabel
    let state, busy = false
    async function sync(method = 'GET') {
      if (busy) return
      busy = true
      like.setAttribute('aria-busy', 'true')
      try {
        let token = localStorage.getItem(key)
        if (!token && method === 'PUT') {
          token = crypto.randomUUID()
          localStorage.setItem(key, token)
        }
        const response = await fetch(api + '/' + slug, {
          method, headers:token ? {'X-Voter':token} : {},
          credentials:'omit', referrerPolicy:'no-referrer', signal:AbortSignal.timeout(8000)
        })
        if (!response.ok) throw response.status
        const snapshot = await response.json()
        if (!Number.isSafeInteger(snapshot.count) || snapshot.count < 0 ||
            typeof snapshot.liked !== 'boolean') throw new Error('Invalid reaction state')
        state = snapshot
        like.setAttribute('aria-pressed', String(state.liked))
        count.textContent = formatArticleNumber(state.count)
        like.setAttribute('aria-label', likeLabel + ' · ' + count.textContent)
        like.hidden = false
      } catch (error) {
        if (method !== 'GET') message(error === 429 ? limited : retry)
      } finally {
        busy = false
        like.removeAttribute('aria-busy')
      }
    }
    like.onclick = () => sync(state.liked ? 'DELETE' : 'PUT')
    window.addEventListener('pageshow', event => { if (event.persisted) sync() })
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sync() })
    sync()
  }
})()
