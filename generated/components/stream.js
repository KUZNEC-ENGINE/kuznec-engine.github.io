// The article highlighter has already marked the strings, numbers and names.
// Keep every token in the DOM so the copy button always copies a valid file.
async function startStream(panel) {
  const find = selector => panel.querySelector(selector)
  const code = find('code.language-kon')
  const pre = find('pre')
  const [play, pause, restart, step, speed, token, scene, objects, ready] = {
    ru: ['Пуск','Пауза','Сначала','Следующий токен','Скорость','Токен','Сцена','Объекты','Сцена готова'],
    en: ['Play','Pause','Restart','Next token','Speed','Token','Scene','Objects','Scene complete'],
    ja: ['再生','一時停止','最初から再生','次のトークン','再生速度','トークン','シーン','オブジェクト','シーン完成'],
    'es-AR': ['Reproducir','Pausar','Reiniciar','Siguiente token','Velocidad','Token','Escena','Objetos','Escena lista']
  }[document.documentElement.lang]
  const {instantiate} = await import('/kon/app.js')
  const parser = await instantiate()
  const source = code.textContent
  const total = JSON.parse(parser.snapshot(source)).items.length
  const tokens = []
  let space = ''
  let end = 0
  for (const part of code.childNodes) {
    const pieces = part.nodeType === Node.TEXT_NODE ? part.data.match(/\s+|\S/g) || [] : [part.textContent]
    for (const piece of pieces) {
      end += piece.length
      if (/^\s+$/.test(piece)) { space += piece; continue }
      const span = document.createElement('span')
      span.className = part.className || ''
      span.textContent = space + piece
      span.hidden = true
      tokens.push({span, end})
      space = ''
    }
  }
  code.replaceChildren(...tokens.map(t => t.span))
  const svg = find('.glade')
  const sun = find('.sun')
  const props = find('.props')
  const shadows = find('.shadows')
  const output = find('output')
  const toggle = find('.stream-play')
  const reset = find('.stream-restart')
  const next = find('.stream-step')
  const rateButton = find('.stream-rate')
  const slider = find('input')
  const progress = find('.stream-pos')
  function label(button, text) {
    button.setAttribute('aria-label', text)
    button.title = text
  }
  label(reset, restart)
  label(next, step)
  label(rateButton, speed + ' 1×')
  slider.setAttribute('aria-label', token)
  slider.max = tokens.length
  find('.stream-caption span').textContent = scene
  const shape = (kind, attributes) => {
    const node = document.createElementNS(svg.namespaceURI, kind)
    for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value)
    return node
  }
  for (let i=1; i<=80; i++) {
    find('.stars').append(shape('circle', {
      cx:i*137.5%400, cy:(i*i*3.1+i*29)%170, r:i%8 ? 0.7 : 1.4, opacity:0.3+(i%6)/10
    }))
  }
  const meshes = new Map([['trees/pine.glb','#pine'],['rocks.glb','#rocks']])
  function draw(items, complete) {
    const light = items.find(item => item.mesh === 'Light')
    sun.style.opacity = light ? Math.min(1, light.scale/3) : 0
    svg.classList.toggle('lit', !!light)
    const active = new Set(items.map(item => item.id))
    for (const node of panel.querySelectorAll('[data-id]')) {
      if (!active.has(node.dataset.id)) node.remove()
    }
    // Project the KON ground coordinates onto the isometric grid in depth order.
    const sorted = items.filter(o => meshes.has(o.mesh)).sort((a,b) => a.x+a.z-b.x-b.z)
    for (const [i,item] of sorted.entries()) {
      if (props.children[i]?.dataset.id === item.id) continue
      const x = 200 + 22*(item.x-item.z)
      const y = 150 + 10*(item.x+item.z)
      const attrs = {'data-id':item.id,transform:'translate('+x+' '+y+') scale('+item.scale+')'}
      const group = shape('g',attrs)
      group.append(shape('use',{href:meshes.get(item.mesh)}))
      props.insertBefore(group,props.children[i] || null)
      const shadow = shape('g',attrs)
      shadow.append(shape('path',{d:item.mesh === 'rocks.glb' ? 'M-42 9 1 -8 30 9 -10 15Z' : 'M-9 -4 9 2 -43 21 -34 13 -67 17 -28 3Z'}))
      shadows.append(shadow)
    }
    const status = (complete ? ready : objects) + ' · ' + items.length + ' / ' + total
    output.textContent = status
    svg.setAttribute('aria-label',status)
  }

  let index = 0, count = -1, timer, rate = 1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let playing = !reduced.matches, visible = false
  function seek(target) {
    for (let i=Math.min(target,index); i<Math.max(target,index); i++) {
      tokens[i].span.hidden = i>=target
    }
    index = target
    const text = source.slice(0, tokens[index-1]?.end || 0)
    const frame = index ? JSON.parse(parser.snapshot(text)) : {items:[],complete:false}
    const complete = frame.complete && index === tokens.length
    const changed = count !== frame.items.length
    if (changed || complete || panel.classList.contains('complete')) draw(frame.items, complete)
    count = frame.items.length
    panel.classList.toggle('complete',complete)
    pre.scrollTop = pre.scrollHeight
    slider.value = index
    slider.style.setProperty('--pos', 100*index/tokens.length + '%')
    progress.textContent = index + ' / ' + tokens.length
    next.disabled = index === tokens.length
    return changed
  }
  function schedule(delay=80) {
    clearTimeout(timer)
    const running = playing && visible && !document.hidden
    panel.classList.toggle('running',running)
    label(toggle, running ? pause : play)
    if (!running) return
    timer = setTimeout(() => {
      const changed = seek(index+1)
      if (index === tokens.length) playing = false
      schedule(changed ? 600 : 80)
    }, delay/rate)
  }
  toggle.onclick = () => {
    if (index === tokens.length) seek(0)
    playing = !panel.classList.contains('running')
    schedule()
  }
  reset.onclick = () => { seek(0); playing = true; schedule() }
  next.onclick = () => { playing = false; seek(index+1); schedule() }
  slider.oninput = () => { playing = false; seek(slider.valueAsNumber); schedule() }
  rateButton.onclick = () => {
    rate = rate === 2 ? 0.5 : rate*2
    rateButton.textContent = rate + '×'
    label(rateButton, speed + ' ' + rateButton.textContent)
    schedule()
  }
  find('.stream-scene').hidden = false
  find('.stream-controls').hidden = false
  panel.classList.add('interactive')
  seek(0)
  schedule()
  document.addEventListener('visibilitychange', () => schedule())
  reduced.addEventListener('change', () => {
    if (reduced.matches) { playing = false; schedule() }
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.4
    schedule()
  }, {threshold:[0,0.4]}).observe(panel)
}

document.addEventListener('DOMContentLoaded', () => {
  startStream(document.querySelector('.stream')).catch(console.error)
})
