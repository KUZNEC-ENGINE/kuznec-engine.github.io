const root = document.documentElement
const nav = document.querySelector('#nav')
const menu = document.querySelector('#menu')
const theme = document.querySelector('#theme')
const details = [...document.querySelectorAll('header details')]

theme.onclick = () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light'
  root.dataset.theme = next
  try { localStorage.setItem('kuznec-theme', next) } catch {}
}
function toggleNav(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleNav(!nav.classList.contains('open'))
function dismiss(event) {
  for (const item of details) {
    if (!item.contains(event.target) || event.target.closest('a')) item.open = false
  }
  if (!menu.contains(event.target) && (!nav.contains(event.target) || event.target.closest('a'))) toggleNav(false)
}
document.addEventListener('click', dismiss)
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) dismiss(event)
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  const active = details.find(item => item.open)
  if (active) {
    active.open = false
    active.querySelector('summary').focus()
  } else if (nav.classList.contains('open')) {
    toggleNav(false)
    menu.focus()
  }
})
for (const link of document.querySelectorAll('.locale a')) {
  if (link.lang === root.lang) link.setAttribute('aria-current', 'page')
  link.addEventListener('click', () => {
    link.search = location.search
    if (location.hash === '#news') link.hash = '#news'
  })
}
