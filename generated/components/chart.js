async function setupChart(chart) {
  const language = document.documentElement.lang
  const labels = {
    ru: ['Программа', 'Сборка', 'Выполнение', 'Терминал', 'Скорость относительно C'],
    en: ['Program', 'Build', 'Run', 'Terminal', 'Speed relative to C'],
    'es-AR': ['Programa', 'Compilación', 'Ejecución', 'Terminal', 'Velocidad con respecto a C']
  }[language]
  const number = new Intl.NumberFormat(language, {maximumFractionDigits: 4})
  const buttons = [...chart.querySelectorAll('button')]
  const image = chart.querySelector('img')
  const table = chart.querySelector('table')
  const rows = table.tBodies[0]
  const response = await fetch('/figures/speed.json')
  if (!response.ok) return
  const data = await response.json()
  buttons[1].textContent = labels[3]
  chart.querySelectorAll('th').forEach((el,i) => el.textContent = labels[i])
  function show(button) {
    const name = button.dataset.plot
    for (const option of buttons) option.setAttribute('aria-pressed',String(option === button))
    image.src = '/figures/' + name + '-' + language + '.svg'
    image.alt = labels[4] + ' · ' + button.textContent
    rows.replaceChildren()
    for (const [lang,program,build,run,limited] of data[name]) {
      const row = rows.insertRow()
      row.insertCell().textContent = lang + ' · ' + program
      row.insertCell().textContent = number.format(build) + '×'
      row.insertCell().textContent = (limited ? '≤ ' : '') + number.format(run) + '×'
    }
  }
  for(const button of buttons) button.onclick = () => show(button)
  show(buttons[0])
  chart.querySelector('.modes').hidden = table.hidden = false
}
for (const chart of document.querySelectorAll('#chart')) setupChart(chart).catch(console.error)
