// Tokenize the rendered text, keeping whitespace and escaped HTML as text.
(() => {
  const keywords = new Set((
    'let var const fn iterator struct enum interface test panics implements extends import ' +
    'pub export packed indirect unsafe if else match for in break continue return try lock ' +
    'as become unreachable mut own panic debug_print taskgroup spawn hold yield type'
  ).split(' '))

  const patterns = {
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

  const names = {kova:'Kova', sh:'Shell', toml:'TOML'}
  const [copy, copied, failed] = {
    ru: ['Скопировать код', 'Скопировано', 'Не удалось скопировать'],
    en: ['Copy code', 'Copied', 'Could not copy'],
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
})()
