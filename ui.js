const find = (s) => document.querySelector(s)
const menuBox = document.createElement('div')
menuBox.id = 'choices'
menuBox.hidden = true
menuBox.setAttribute('role', 'listbox')
menuBox.tabIndex = -1
document.body.append(menuBox)
let trigger,
  highlight = 0
function closeMenu(focus = false) {
  if (!trigger) return
  trigger.setAttribute('aria-expanded', 'false')
  menuBox.hidden = true
  if (focus) trigger.focus({ preventScroll: true })
  trigger = null
}
function markChoice(i) {
  const rows = menuBox.children
  highlight = (i + rows.length) % rows.length
  for (let row of rows) row.classList.toggle('active', row === rows[highlight])
  const row = rows[highlight]
  menuBox.setAttribute('aria-activedescendant', row.id)
  if (row.offsetTop < menuBox.scrollTop) menuBox.scrollTop = row.offsetTop
  if (
    row.offsetTop + row.offsetHeight >
    menuBox.scrollTop + menuBox.clientHeight
  )
    menuBox.scrollTop = row.offsetTop + row.offsetHeight - menuBox.clientHeight
}
function openMenu(btn, select) {
  if (trigger === btn) return closeMenu(true)
  closeMenu()
  trigger = btn
  btn.setAttribute('aria-expanded', 'true')
  menuBox.replaceChildren()
  menuBox.dir = select.id === 'language' ? 'ltr' : lang === 'fa' ? 'rtl' : 'ltr'
  menuBox.setAttribute('aria-label', tr(select.id))
  const icons =
    select.id === 'mode'
      ? team
        ? ['🧵', '🎯', '💣', '⏱️', '⚡', '🛡️']
        : ['🔵', '✌️', '🌀', '⚙️', '🕳️', '🧲', '🕰️', '🎱', '🪄', '🌧️', '✂️']
      : []
  Array.from(select.options).forEach((opt, i) => {
    const row = document.createElement('div')
    row.id = 'choice-' + i
    row.setAttribute('role', 'option')
    row.setAttribute('aria-selected', opt.selected)
    row.textContent = (icons[i] ? icons[i] + '  ' : '') + opt.text
    row.onclick = () => {
      closeMenu(true)
      if (i === select.selectedIndex) return
      select.selectedIndex = i
      select.dispatchEvent(new Event('change', { bubbles: true }))
    }
    menuBox.append(row)
  })
  const rect = btn.getBoundingClientRect()
  const up =
    rect.top > innerHeight - rect.bottom && innerHeight - rect.bottom < 310
  menuBox.hidden = false
  menuBox.style.width =
    Math.min(
      innerWidth - 24,
      Math.max(rect.width, select.id === 'mode' ? 258 : 182),
    ) + 'px'
  menuBox.style.maxHeight =
    Math.min(358, (up ? rect.top : innerHeight - rect.bottom) - 22) + 'px'
  menuBox.style.left =
    Math.max(
      10,
      Math.min(
        innerWidth - menuBox.offsetWidth - 12,
        menuBox.dir === 'rtl' ? rect.right - menuBox.offsetWidth : rect.left,
      ),
    ) + 'px'
  menuBox.style.top =
    (up ? rect.top - menuBox.offsetHeight - 9 : rect.bottom + 9) + 'px'
  menuBox.scrollTop = 0
  menuBox.focus({ preventScroll: true })
  markChoice(select.selectedIndex)
}
menuBox.onkeydown = (e) => {
  if (e.key === 'Tab') {
    closeMenu(true)
    return
  }
  e.preventDefault()
  if (e.key === 'Escape') closeMenu(true)
  else if (['Enter', ' '].includes(e.key)) menuBox.children[highlight].click()
  else if (e.key === 'ArrowDown') markChoice(highlight + 1)
  else if (e.key === 'ArrowUp') markChoice(highlight - 1)
  else if (e.key === 'Home') markChoice(0)
  else if (e.key === 'End') markChoice(menuBox.children.length - 1)
}
document.addEventListener('pointerdown', (e) => {
  if (!menuBox.contains(e.target) && !trigger?.contains(e.target)) closeMenu()
})
for (const event of ['resize', 'scroll', 'hashchange'])
  window.addEventListener(event, () => closeMenu())
function picker(id) {
  const select = $(id)
  let btn = $(id + 'Btn')
  if (!btn) {
    btn = document.createElement('button')
    btn.type = 'button'
    btn.className = 'picker'
    btn.id = id + 'Btn'
    select.hidden = true
    select.after(btn)
    btn.setAttribute('aria-haspopup', 'listbox')
    btn.setAttribute('aria-expanded', 'false')
    btn.setAttribute('aria-controls', 'choices')
    btn.onclick = () => openMenu(btn, select)
    btn.onkeydown = (e) => {
      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        openMenu(btn, select)
      }
    }
    select.addEventListener('change', () => picker(id))
  }
  const value = select.selectedOptions[0].text
  btn.setAttribute('aria-label', tr(id) + ' · ' + value)
  btn.textContent = id === 'language' ? lang.toUpperCase() : value
  if (id === 'language')
    btn.insertAdjacentHTML(
      'afterbegin',
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>',
    )
}
function localize() {
  puzzleLocale()
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr'
  document.title = 'FUN | ' + tr('title')
  $('language').value = lang
  for (let id of ['sound', 'help', 'reset'])
    $(id).setAttribute('aria-label', tr(id))
  find('.logo').setAttribute('aria-label', tr('home') + ' FUN')
  const [first, last] = tr('heading').split('|')
  find('h1').innerHTML =
    '<i>✦</i><div>' + first + '<span>' + last + '</span></div><i>✦</i>'
  document.querySelectorAll('.card').forEach((el, i) => {
    el.querySelector('article div').innerHTML =
      '<h2>' +
      tr(['teams', 'balls', 'puzzle'][i]) +
      '</h2>' +
      tr(['sub1', 'sub2', 'tease'][i])
    el.querySelector('b').firstChild.nodeValue = tr('play')
  })
  find('.bar a').lastChild.nodeValue = tr('back')
  find('aside label.speed').firstChild.nodeValue = tr('speed')
  const speeds = ['0.5×', tr('normal'), '2×', '4×']
  Array.from($('speed').options).forEach((opt, i) => (opt.text = speeds[i]))
  picker('language')
  picker('speed')
  const guide = find('dialog')
  ;['help', 'intro', 'teams', 'teamHelp', 'balls', 'ballHelp'].forEach(
    (key, i) => (guide.children[i].textContent = tr(key)),
  )
  guide.querySelector('button').textContent = tr('ok')
}
$('language').onchange = () => {
  lang = $('language').value
  saveSetting('lang', lang)
  localize()
  for (const t of teams)
    if (t.country != null) t.name = tr('countries')[t.country]
  if (!$('game').hidden) {
    if (team)
      for (let p of items)
        if (p.country != null) p.name = tr('countries')[p.country]
    setupGame()
    updateHint()
    $('run').textContent = tr(
      {
        ready: 'start',
        play: 'pause',
        pause: 'resume',
        end: 'replay',
        break: 'pause',
      }[phase],
    )
    draw()
  }
}
localize()
