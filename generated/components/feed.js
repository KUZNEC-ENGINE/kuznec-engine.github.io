const filters = [...document.querySelectorAll('[data-filter]')]
const stories = [...document.querySelectorAll('.card')]
const more = document.querySelector('.more')
const empty = document.querySelector('.empty')
const archive = !!document.querySelector('.news h1')
const params = new URLSearchParams(location.search)
function filterNews(tag) {
  let matches = 0
  for (const item of filters) item.setAttribute('aria-pressed', String(item.dataset.filter === tag))
  for (const item of stories) {
    const match = tag === 'all' || item.dataset.tag === tag
    item.hidden = !match || (!archive && matches >= 6)
    if (match) matches++
  }
  empty.hidden = matches > 0
  more.hidden = archive || matches <= 6
}
for (const button of filters) button.onclick = () => {
  const tag = button.dataset.filter
  const url = new URL(location.href)
  if (tag === 'all') url.searchParams.delete('tag')
  else url.searchParams.set('tag',tag)
  history.replaceState(null, '', url)
  filterNews(tag)
}
const selected = params.get('tag')
filterNews(filters.some(item => item.dataset.filter === selected) ? selected : 'all')
