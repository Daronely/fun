const canvas = document.querySelector('canvas'),
  c = canvas.getContext('2d'),
  tau = 2 * Math.PI,
  R = 248
const colors = [
  yellow,
  pink,
  blue,
  lime,
  '#b199ff',
  '#ff8752',
  '#57e6c5',
  '#feacdf',
]
let teams = tr('countries').map((name, i) => ({
  country: i,
  name,
  icon: ['🇮🇷', '🇧🇷', '🇯🇵', '🇦🇷'][i],
}))
let team,
  gun = false,
  goal = 128,
  items,
  bullets,
  pickup,
  particles,
  time,
  angle,
  phase,
  delay,
  muted = readSetting('mute') === 'yes',
  audio
function beep(f = 430) {
  if (muted || !audio || audio.currentTime < (beep.next || 0)) return
  beep.next = audio.currentTime + 0.045
  const o = audio.createOscillator(),
    g = audio.createGain()
  o.frequency.value = f
  o.type = 'triangle'
  o.connect(g)
  g.connect(audio.destination)
  if (window.funAudioTap) g.connect(window.funAudioTap)
  g.gain.setValueAtTime(0.16, audio.currentTime)
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12)
  o.start()
  o.stop(audio.currentTime + 0.13)
}
function soundIcon() {
  $('sound').innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M2 9h4l6-5v16l-6-5H2Z"/><path d="' +
    (muted ? 'M16 9l6 6m0-6-6 6' : 'M16 8q4 4 0 8m3-11q7 7 0 14') +
    '"/></svg>'
  $('sound').setAttribute('aria-pressed', !muted)
}
soundIcon()
$('sound').onclick = () => {
  muted = !muted
  saveSetting('mute', muted ? 'yes' : 'no')
  soundIcon()
  beep()
}
$('help').onclick = () => {
  if (phase === 'play') toggle()
  document.querySelector('dialog').showModal()
}
function roster() {
  $('list').replaceChildren()
  teams.forEach((t, i) => {
    const div = document.createElement('div')
    div.className = 'row'
    div.innerHTML = `<label class="photo" tabindex="0" role="button" title="${tr('photo')}"><input type="file" accept="image/*" hidden></label><input dir="auto" maxlength="18" placeholder="${tr('name')}" aria-label="${tr('name')}"><button aria-label="${tr('remove')}">×</button>`
    const [file, name] = div.querySelectorAll('input')
    file.parentElement.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault()
        file.click()
      }
    }
    file.parentElement.append(t.img || t.icon)
    file.onchange = async () => {
      const pic = new Image()
      if (!file.files.length) return
      pic.src = URL.createObjectURL(file.files[0])
      try {
        await pic.decode()
        const crop = document.createElement('canvas')
        crop.width = crop.height = 128
        let s = Math.min(pic.width, pic.height)
        crop
          .getContext('2d')
          .drawImage(
            pic,
            (pic.width - s) / 2,
            (pic.height - s) / 2,
            s,
            s,
            0,
            0,
            128,
            128,
          )
        t.img = new Image()
        t.img.src = crop.toDataURL()
        await t.img.decode()
        if (team && !$('game').hidden) {
          roster()
          reset()
        }
      } catch {
        alert(tr('badPhoto'))
      } finally {
        URL.revokeObjectURL(pic.src)
      }
    }
    name.value = t.name
    name.oninput = () => {
      delete t.country
      t.name = name.value
      reset()
    }
    div.lastChild.disabled = teams.length <= 2
    div.lastChild.onclick = () => {
      teams.splice(i, 1)
      roster()
      reset()
    }
    $('list').append(div)
  })
  $('add').disabled = teams.length >= 8
}
function route() {
  team = location.hash === '#teams'
  $('game').hidden = !team && location.hash !== '#balls'
  $('puzzle').hidden = location.hash !== '#password'
  $('menu').hidden = !$('game').hidden || !$('puzzle').hidden
  field.value = ''
  unlocked = 1
  if (!$('puzzle').hidden) puzzleLocale()
  phase = 'ready'
  scrollTo(0, 0)
  if ($('game').hidden) {
    items = []
    $('options').replaceChildren()
    return
  }
  setupGame()
  reset()
}
function setupGame() {
  $('title').textContent = tr(team ? 'teams' : 'balls')
  canvas.setAttribute('aria-label', $('title').textContent)
  options()
  if (team) {
    $('add').onclick = () => {
      teams.push({
        name: tr('team') + ' ' + num(teams.length + 1),
        icon: ['🐯', '🦊', '🐸', '🐵', '🐼', '🦁', '🐨', '🐲'][teams.length],
      })
      roster()
      reset()
      $('list').scrollTop = 999
    }
    roster()
  } else {
    $('goal').value = goal
    $('goal').onchange = (e) => {
      goal = +e.target.value
      reset()
    }
  }
  if (!team) picker('goal')
}
const cos = Math.cos,
  sin = Math.sin,
  len = Math.hypot,
  random = Math.random
function velocity(p, a, s) {
  p.vx = cos(a) * s
  p.vy = sin(a) * s
}
function sphere(x, y, g, a) {
  let p = { x, y, g, r: Math.max(4, 30 * 0.824 ** g), color: colors[g % 8] }
  velocity(p, a, 130 + random() * 60)
  return p
}
const mayhemDuration = 40
let finale = false,
  lastCountdown = 4
function mayhem() {
  return team && battleMode === 5
}
function mayhemStage() {
  const titles = {
    fa: ['نبرد امتیازی', 'هجوم آیتم‌ها', 'فینال حذفی'],
    en: ['Knockout rush', 'Item frenzy', 'Last team standing'],
    ru: ['Бой за очки', 'Ливень бонусов', 'Финал на выбывание'],
  }
  return titles[lang][finale ? 2 : time >= 20 ? 1 : 0]
}
function startFinale() {
  finale = true
  const best = Math.max(...items.map((p) => p.points))
  for (const p of items) {
    p.bombHits = 0
    p.hp = 10
    p.shield = best > 0 && p.points === best
    p.safe = 0
    p.shots = 0
    burst(p)
  }
  bullets = []
  bombs = []
  pickup = drop()
  delay = time
  beep(1100)
}
function mayhemOverlay() {
  const remaining = Math.ceil(mayhemDuration - time)
  const color = finale ? pink : time >= 20 ? yellow : lime
  c.save()
  c.beginPath()
  c.arc(
    0,
    0,
    R + 4,
    -Math.PI / 2,
    -Math.PI / 2 + tau * (finale ? 1 : Math.max(0, 1 - time / mayhemDuration)),
  )
  c.lineWidth = 6
  c.strokeStyle = color
  c.stroke()
  c.restore()
  if (!finale || time < 42) {
    const caption = mayhemStage() + (finale ? '' : ' · ' + num(remaining))
    c.fillStyle = ink
    c.fillRect(-106, -269, 212, 30)
    label(caption, 0, -253, 16, color, 200)
  }
  for (const p of items) {
    if (p.safe > time) {
      c.beginPath()
      c.arc(p.x, p.y, 32 + 2 * sin(time * 13), 0, tau)
      c.strokeStyle = lime
      c.lineWidth = 3
      c.stroke()
    }
    if (p.hitUntil > time)
      label(
        p.hitText,
        p.x,
        Math.max(-225, p.y - 44 - 22 * (1 - (p.hitUntil - time) / 0.65)),
        19,
        yellow,
      )
  }
}
function reset() {
  finale = false
  lastCountdown = 4
  document.querySelector('.speed').hidden = mayhem()
  prepare()
  party = []
  fps = 0
  $('run').disabled = false
  acc = time = angle = delay = 0
  phase = 'ready'
  particles = []
  bullets = []
  pickup = team && gun ? drop() : null
  items = team
    ? teams.map((t, i) => {
        let a = (tau * i) / teams.length - 0.75,
          p = {
            ...t,
            x: 135 * cos(a),
            y: 135 * sin(a),
            r: 24,
            color: colors[i],
            hp: gun ? 10 : 1,
            points: 0,
            bombHits: 0,
            shots: 0,
            next: 0,
            lines: [{ x: R * cos(a), y: R * sin(a) }],
          }
        velocity(p, a + 1 + random() * 1.1, 195)
        return p
      })
    : [sphere(pressMode === 3 ? -140 : -90, 90, 0, 1)]
  if (team && battleMode === 3)
    carrier = items[Math.floor(random() * items.length)]
  $('run').textContent = tr('start')
  draw()
}
function toggle() {
  if (phase === 'break') return
  if (!audio && window.AudioContext) audio = new AudioContext()
  audio?.resume()
  if (phase === 'end') reset()
  slow = 0
  phase = phase === 'play' ? 'pause' : 'play'
  $('run').textContent = phase === 'pause' ? tr('resume') : tr('pause')
}
$('run').onclick = toggle
$('reset').onclick = reset
onkeydown = (e) => {
  if (
    e.code === 'Space' &&
    !e.repeat &&
    menuBox.hidden &&
    !e.target.closest('.photo') &&
    !$('game').hidden &&
    !document.querySelector('dialog[open]') &&
    !/INPUT|BUTTON|SELECT/.test(e.target.tagName)
  ) {
    e.preventDefault()
    toggle()
  }
}
function burst(p) {
  for (let j = 0; j < 9; j++) {
    let q = { x: p.x, y: p.y, color: p.color, life: 0.32 }
    velocity(q, random() * tau, 50 + random() * 130)
    particles.push(q)
  }
}
function move(p, dt) {
  p.x += p.vx * dt
  p.y += p.vy * dt
  const d2 = p.x * p.x + p.y * p.y
  if (d2 > (R - p.r) ** 2) {
    const d = Math.sqrt(d2)
    let x = p.x / d,
      y = p.y / d,
      k = 2 * (p.vx * x + p.vy * y)
    p.x = x * (R - p.r)
    p.y = y * (R - p.r)
    if (k > 0) {
      p.vx -= k * x
      p.vy -= k * y
      if (team) {
        const normal = Math.atan2(-y, -x)
        const deflect = Math.atan2(p.vy * x - p.vx * y, -p.vx * x - p.vy * y)
        velocity(
          p,
          normal - Math.max(-1, Math.min(1, deflect + (random() - 0.5) * 0.6)),
          195,
        )
      }
      if (team && !gun) p.lines.push({ x: x * R, y: y * R })
      if (team) beep(280)
    }
  }
}
function hit(p, a, b) {
  let x = b.x - a.x,
    y = b.y - a.y,
    t = Math.min(
      1,
      Math.max(0, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1)),
    )
  return len(p.x - a.x - t * x, p.y - a.y - t * y) < p.r
}
function battle(dt) {
  for (let p of items) move(p, dt)
  for (let [i, p] of items.entries())
    for (let q of items.slice(i + 1)) {
      let x = p.x - q.x,
        y = p.y - q.y,
        d = len(x, y) || 0.01
      if (d >= 48) continue
      x /= d
      y /= d
      const a = (48 - d) / 2
      p.x += a * x
      p.y += a * y
      q.x -= a * x
      q.y -= a * y
      if (
        battleMode === 3 &&
        time > passTime &&
        (p === carrier || q === carrier)
      ) {
        carrier = p === carrier ? q : p
        passTime = time + 0.25
        beep(760)
      }
      if ((p.vx - q.vx) * x + (p.vy - q.vy) * y < 0) {
        const dir = Math.atan2(y, x)
        velocity(p, dir + random() - 0.5, 195)
        velocity(q, dir + Math.PI + random() - 0.5, 195)
      }
    }
  if (!gun) {
    for (const p of items) {
      p.lines = p.lines.filter((l) => {
        if (items.some((q) => q !== p && hit(q, p, l))) {
          burst({ ...l, color: p.color })
          beep(670)
          return false
        }
        return true
      })
      p.hp = p.lines.length
    }
  } else {
    if (mayhem() && !finale) {
      const left = Math.ceil(mayhemDuration - time)
      if (left <= 0) startFinale()
      else if (left < lastCountdown) {
        lastCountdown = left
        beep(780 - left * 100)
      }
    }
    attacks(dt)
  }
  // Only the elimination final may remove a team.
  if (mayhem() && !finale) return
  items = items.filter((p) => {
    if (p.hp <= 0) burst(p)
    return p.hp > 0
  })
  if (items.length <= 1) finish()
}
const battles = [
  [
    'نبرد نخ‌ها',
    'هر ضربه به دیوار یه نخ می‌سازه. اگه حریف آخرین نخ رو ببره، تیم حذف می‌شه.',
  ],
  [
    'اسلحه',
    'اسلحه رو بردار و خودکار شلیک کن. پنج تیر یک تیم با سلامت کامل رو حذف می‌کنه.',
  ],
  [
    'بمباران',
    'هر تیم بمب برداره به سمت نزدیک‌ترین حریف پرتابش می‌کنه. برخورد مستقیم ۵ واحد و موج انفجار فقط ۱ واحد آسیب می‌زنه.',
  ],
  [
    'بمب ساعتی',
    'با برخورد به رقیب، بمب رد و بدل می‌شه. وقتی شمارش تموم بشه، صاحب بمب ۵ واحد سلامت از دست می‌ده.',
  ],
  [
    'لیزر چرخان',
    'دو پرتو دور میدان می‌چرخن. هر برخورد ۲ واحد سلامت کم می‌کنه. قلب‌ها ۲ واحد اضافه می‌کنن.',
  ],
  [
    'هرج‌ومرج',
    '۴۰ ثانیه برای امتیاز گرفتن! هر حذف یک ستاره داره و حریف برمی‌گرده. از ثانیهٔ ۲۰ آیتم‌ها سریع‌تر می‌رسن. پیشتازها فینال رو با سپر شروع می‌کنن. اولین بمب مستقیم هر جان کشنده نیست.',
  ],
]
const presses = [
  ['کلاسیک', 'اهرم توپ رو به دیواره فشار می‌ده و دو توپ از نسل بعدی می‌سازه.'],
  ['دو بازو', 'دو سر اهرم هم‌زمان توپ‌ها رو به دیوار فشار می‌دن.'],
  ['سه‌پره', 'سه پره با فاصله‌های مساوی میدان رو جارو می‌کنن.'],
  [
    'چرخ‌دنده',
    'چرخ‌دنده روی دنده‌های مهرهٔ مرکزی می‌چرخه و هر توپی رو که به دندانه‌هاش برسه دو تا می‌کنه.',
  ],
  ['سیاه‌چاله', 'مرکز میدان توپ‌ها رو می‌بلعه و دوتا توپ از لبه برمی‌گردونه.'],
  [
    'جاذبهٔ گردان',
    'جهت جاذبه همراه فلش دور میدان می‌چرخه و مسیر توپ‌ها رو عوض می‌کنه.',
  ],
  [
    'پاندول',
    'اهرم هر چند ثانیه برعکس می‌چرخه. هر دو طرفش توپ‌ها رو له می‌کنن.',
  ],
  [
    'پین‌بال',
    'ضربه‌گیرهای صورتی توپ‌ها رو با سرعت به سمت دیواره پرتاب می‌کنن.',
  ],
  [
    'دروازه‌ها',
    'توپ با ورود به هر دروازه از اون یکی بیرون میاد و تغییر جهت می‌ده.',
  ],
  [
    'بارش رنگی',
    'از بالای میدان مرتب توپ‌های نسل اول می‌بارن و با فشار اهرم تکثیر می‌شن.',
  ],
  [
    'لیزر برش',
    'هر بار که پرتو صورتی از روی توپ رد بشه، اون رو به دو توپ تقسیم می‌کنه.',
  ],
]
let battleMode = 0,
  pressMode = 0,
  bombs,
  blasts,
  carrier,
  fuse,
  passTime,
  dropIndex,
  slow,
  shatter,
  shards,
  spin,
  spawnAt
function options() {
  const names = currentModes()
  $('options').innerHTML =
    `<div class="modeRow"><label>${tr('mode')}<select id="mode">${names.map((m) => '<option>' + m[0] + '</option>').join('')}</select></label><button id="shuffle" aria-label="${tr('random')}" title="${tr('random')}"><svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="5" fill="none" stroke="currentColor" stroke-width="2.3"/><circle cx="7" cy="7" r="1.8"/><circle cx="17" cy="7" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/></svg></button></div><p id="hint"></p>` +
    (team
      ? `<small>${tr('edit')}</small><div id="list"></div><button id="add">+ ${tr('add')}</button>`
      : `<label>${tr('goal')}<select id="goal">${[16, 64, 128, 256, 512, 1024, 4096, 16384, 32768, 65536, Infinity].map((n) => '<option value="' + n + '">' + (isFinite(n) ? countText(n) : '∞ ' + tr('infinity')) + '</option>').join('')}</select></label><div class="score"><div id="best"></div><div id="meter" dir="ltr"></div></div>`)
  const mode = $('mode')
  mode.selectedIndex = team ? battleMode : pressMode
  mode.onchange = () => {
    if (team) battleMode = mode.selectedIndex
    else pressMode = mode.selectedIndex
    reset()
  }
  $('shuffle').onclick = () => {
    mode.selectedIndex =
      (mode.selectedIndex + 1 + Math.floor(random() * (names.length - 1))) %
      names.length
    mode.dispatchEvent(new Event('change'))
  }
  picker('mode')
}
function updateHint() {
  $('hint').textContent = currentModes()[team ? battleMode : pressMode][1]
  if (!team) {
    $('meter').parentElement.hidden = goal !== Infinity
    $('best').hidden = goal !== Infinity
    $('best').textContent =
      '🏆 ' +
      tr('best') +
      ' · ' +
      countText(+readSetting('best' + pressMode, 0))
  }
}
function prepare() {
  gun = battleMode !== 0
  bombs = []
  blasts = []
  carrier = null
  fuse = 4
  passTime = 0
  dropIndex = 0
  spin = 1
  spawnAt = 0.85
  slow = shatter = 0
  shards = []
  updateHint()
}
const drops = [
  [],
  ['gun'],
  ['bomb'],
  [],
  ['heart'],
  ['gun', 'bomb', 'heart', 'shield', 'bomb', 'gun'],
]
function drop() {
  const cycle =
    mayhem() && finale
      ? ['gun', 'bomb', 'gun', 'bomb', 'shield']
      : drops[battleMode]
  if (!cycle.length) return null
  const a = random() * tau,
    d = dropIndex ? random() * 190 : 0
  return {
    x: d * cos(a),
    y: d * sin(a),
    type: cycle[dropIndex++ % cycle.length],
  }
}
function damage(p, amount = 2, owner = null) {
  if (mayhem()) {
    if (p.safe > time || p.hp <= 0) return
    // A first direct bomb cannot finish a wounded player. Splash is never lethal.
    if (!p.shield && (amount === 5 || amount === 1)) {
      const direct = amount === 5
      if (direct) p.bombHits++
      if (!direct || p.bombHits === 1) amount = Math.min(amount, p.hp - 1)
      if (direct) p.safe = time + 0.85
    }
    p.hitUntil = time + 0.65
    p.hitText = p.shield || !amount ? '🛡️' : '−' + num(amount)
  }
  if (p.shield) p.shield = false
  else p.hp -= amount
  if (mayhem() && !finale && p.hp <= 0) {
    owner.points++
    p.bombHits = 0
    p.hp = 10
    p.safe = time + 1.8
    p.shots = 0
    p.hitText = '↻'
    explode(p, 55)
    owner.hitText = '★ +1'
    owner.hitUntil = time + 0.65
  }
  burst(p)
  beep(95)
}
function explode(b, r) {
  blasts.push({ x: b.x, y: b.y, r, until: time + 0.4 })
  burst({ ...b, color: yellow })
  beep(75)
}
function attacks(dt) {
  if (battleMode === 3) {
    if (time >= fuse) {
      damage(carrier, 5)
      explode(carrier, 70)
      fuse = time + 3.5
      const rest = items.filter((q) => q !== carrier)
      carrier = rest[Math.floor(random() * rest.length)]
    }
    return
  }
  if (battleMode === 4) {
    angle += dt * (1.15 + time * 0.045)
    for (let p of items)
      if (
        Math.abs(p.x * sin(angle) - p.y * cos(angle)) < 27 &&
        time >= (p.safe || 0)
      ) {
        damage(p)
        p.safe = time + 0.85
      }
  }
  if (!pickup && time >= delay) pickup = drop()
  if (pickup && time - delay > (mayhem() && time >= 20 ? 0.55 : 1.5)) {
    const q = closest(pickup, items)
    const dir = Math.atan2(q.y - pickup.y, q.x - pickup.x)
    pickup.x += dt * 240 * cos(dir)
    pickup.y += dt * 240 * sin(dir)
  }
  for (let p of items) {
    if (pickup && len(p.x - pickup.x, p.y - pickup.y) < 48) {
      const q = closest(
        p,
        items.filter((t) => t !== p),
      )
      switch (pickup.type) {
        case 'bomb':
          bombs.push({ x: p.x, y: p.y, owner: p, q, until: time + 0.8 })
          break
        case 'heart':
          p.hp = mayhem() ? Math.min(14, p.hp + 2) : p.hp + 2
          burst({ ...p, color: pink })
          break
        case 'shield':
          p.shield = true
          break
        default:
          p.shots = battleMode === 5 ? 3 : 4
      }
      pickup = null
      delay = time + [0, 2.6, 0.85, 0, 2, time >= 20 ? 0.45 : 1][battleMode]
      beep(900)
    }
    if (p.shots && p.next <= time) {
      const q = closest(
        p,
        items.filter((t) => t !== p),
      )
      const lead = len(q.x - p.x, q.y - p.y) / 680,
        b = { x: p.x, y: p.y, owner: p }
      velocity(
        b,
        Math.atan2(q.y + q.vy * lead - p.y, q.x + q.vx * lead - p.x),
        680,
      )
      bullets.push(b)
      p.shots--
      p.next = time + 0.31
      beep(140)
    }
  }
  bullets = bullets.filter((b) => {
    b.x += dt * b.vx
    b.y += dt * b.vy
    let p = items.find((p) => p !== b.owner && len(p.x - b.x, p.y - b.y) < 29)
    if (p) {
      damage(p, 2, b.owner)
      return false
    }
    return len(b.x, b.y) < R
  })
  bombs = bombs.filter((b) => {
    const a = Math.atan2(b.q.y - b.y, b.q.x - b.x)
    b.x += dt * 485 * cos(a)
    b.y += dt * 485 * sin(a)
    if (time < b.until && len(b.x - b.q.x, b.y - b.q.y) > 26) return true
    explode(b, 78)
    for (const p of items) {
      const distance = len(b.x - p.x, b.y - p.y)
      if (p !== b.owner && distance <= 78)
        damage(p, p === b.q && distance <= 26 ? 5 : 1, b.owner)
    }
    return false
  })
}
function closest(p, list) {
  return list.reduce((a, b) =>
    len(a.x - p.x, a.y - p.y) < len(b.x - p.x, b.y - p.y) ? a : b,
  )
}
function effects() {
  if (battleMode === 4) {
    let end = { x: R * cos(angle), y: R * sin(angle) }
    laser({ x: -end.x, y: -end.y }, end)
  }
  if (pickup) {
    circle(pickup.x, pickup.y, 24 + sin(time * 6) * 2, lime)
    if (pickup.type === 'gun') weapon(pickup.x, pickup.y)
    else
      label(
        { heart: '❤️', bomb: '💣', shield: '🛡️' }[pickup.type],
        pickup.x,
        pickup.y + 1,
        27,
      )
  }
  for (let b of bombs) {
    circle(b.x, b.y, 16, yellow)
    label('💣', b.x, b.y, 24)
  }
  for (let b of blasts)
    circle(
      b.x,
      b.y,
      b.r * Math.max(0, Math.min(1, 1 - (b.until - time) / 0.4)),
      '#ffa32d88',
    )
}
function laser(a, b) {
  line(a, b, '#fc30797a', 16)
  line(a, b, pink, 7)
  line(a, b, 'white', 2)
}
const bumpers = [
  { x: -95, y: 75 },
  { x: 95, y: 75 },
  { x: 0, y: -110 },
]
const gates = [
  { x: -140, y: -60 },
  { x: 140, y: 60 },
]
function arms() {
  const count = [1, 2, 3, 0, 0, 1, 1, 1, 1, 1, 1][pressMode]
  return Array.from({ length: count }, (_, i) => {
    const a = angle + (i * tau) / count
    return { a, x: cos(a), y: sin(a) }
  })
}
function crush(dt) {
  const m = pressMode,
    limit = goal
  spin = m === 6 && Math.floor(time / 2.35) % 2 ? -1 : 1
  angle += dt * spin * (m === 10 ? 1.2 : 1.9)
  const blades = arms(),
    gx = 160 * cos(angle),
    gy = 160 * sin(angle)
  const next = []
  if (m === 9 && time >= spawnAt && items.length < limit) {
    items.push(sphere(random() * 150 - 75, -185, 0, 1.57))
    spawnAt = time + 0.65
  }
  const gravity =
    m === 5
      ? { x: 345 * cos(time * 2.6), y: 345 * sin(time * 2.6) }
      : { x: 0, y: 160 }
  let remaining = limit - items.length
  for (let p of items) {
    if (m === 4) {
      p.vx = (p.vx - p.x * dt * 4) * (1 - 1.5 * dt)
      p.vy = (p.vy - p.y * dt * 4) * (1 - 1.5 * dt)
    } else {
      p.vx += dt * gravity.x
      p.vy += dt * gravity.y
      if (p.vx * p.vx + p.vy * p.vy > 270 * 270)
        velocity(p, Math.atan2(p.vy, p.vx), 270)
    }
    move(p, dt)
    const d = m === 4 ? len(p.x, p.y) : 0
    let split = m === 4 && d < 34 + p.r
    if (m === 3) {
      const theta = Math.atan2(p.y, p.x)
      const stop = 101 + p.r + 6 * cos(20 * theta)
      if (p.x * p.x + p.y * p.y < stop * stop) {
        const nx = cos(theta),
          ny = sin(theta),
          vn = nx * p.vx + ny * p.vy
        p.x = stop * nx
        p.y = stop * ny
        if (vn < 0) {
          p.vx -= 2 * vn * nx
          p.vy -= 2 * vn * ny
        }
      }
      const dx = p.x - gx,
        dy = p.y - gy
      if (dx * dx + dy * dy < (69 + p.r) ** 2)
        split =
          len(dx, dy) <
          60 + p.r + 7 * cos(12 * (Math.atan2(dy, dx) - gearRotation()))
    }
    if (m === 7)
      for (let b of bumpers) {
        const dx = p.x - b.x,
          dy = p.y - b.y,
          r = len(dx, dy)
        if (r < 25 + p.r) {
          const a = Math.atan2(dy, dx)
          p.x = b.x + (25 + p.r) * cos(a)
          p.y = b.y + (25 + p.r) * sin(a)
          velocity(p, a, 270)
        }
      }
    if (m === 8 && time > (p.cool || 0))
      for (let i = 0; i < 2; i++) {
        const b = gates[i],
          other = gates[1 - i]
        if (len(p.x - b.x, p.y - b.y) < 30 + p.r) {
          p.x = other.x
          p.y = other.y
          p.cool = time + 0.6
          velocity(p, Math.atan2(-p.y, -p.x) + random() - 0.5, 245)
          break
        }
      }
    let direction = angle
    for (let arm of blades) {
      let { x, y } = arm,
        axial = p.x * x + p.y * y,
        side = (p.y * x - p.x * y) * spin
      if (axial <= 0 || Math.abs(side) >= p.r + 10) continue
      direction = arm.a
      if (m === 10) {
        split = true
        break
      }
      let sign = side < 0 ? -1 : 1
      if (sign > 0) {
        let slide = Math.max(105, p.vx * x + p.vy * y) * dt
        p.x += x * slide
        p.y += y * slide
      }
      let shift = ((p.r + 10) * sign - side) * spin
      p.x -= shift * y
      p.y += shift * x
      if (len(p.x, p.y) >= R - p.r - 0.1) {
        split = true
        break
      }
      let v = Math.max(95, p.vx * x + p.vy * y),
        w = spin * (sign > 0 ? axial * 1.9 - 8 : -100)
      p.vx = x * v - y * w
      p.vy = y * v + x * w
    }
    if (split && remaining > 0) {
      remaining--
      const base = m === 4 ? random() * tau : direction
      for (const sign of [-1, 1]) {
        const dir =
          base +
          (m === 3 ? 1.45 : 0) +
          spin * (0.85 + sign * 0.42 + random() * 0.25)
        const radius = m === 4 ? 201 : 160
        next.push(
          sphere(
            radius * cos(dir),
            radius * sin(dir),
            p.g + 1,
            dir + Math.PI + sign * (0.2 + random() * 0.75),
          ),
        )
      }
      if (particles.length < 200) {
        burst(p)
        beep(300 + p.g * 55)
      }
      p.dead = true
    }
  }
  if (next.length) {
    let j = 0
    for (let i = 0; i < items.length; i++)
      if (!items[i].dead) items[j++] = items[i]
    items.length = j
    for (const child of next) items.push(child)
  }
  if (items.length >= goal) finish()
}
// A 12-tooth planet rolls around a fixed 20-tooth gear.
function gearRotation() {
  return (angle * 32) / 12 + Math.PI / 12
}
function cog(radius, teeth, fill) {
  c.beginPath()
  for (let i = 0; i < teeth; i++)
    for (const [offset, dr] of [
      [-0.34, -7],
      [-0.18, 7],
      [0.18, 7],
      [0.34, -7],
    ]) {
      const a = ((i + offset) * tau) / teeth
      c.lineTo((radius + dr) * cos(a), (radius + dr) * sin(a))
    }
  c.closePath()
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = 3
  c.stroke()
}
function nut(r) {
  c.beginPath()
  for (let i = 0; i < 6; i++)
    c.lineTo(r * cos((tau * i) / 6), r * sin((tau * i) / 6))
  c.closePath()
  c.fillStyle = 'white'
  c.fill()
  c.strokeStyle = ink
  c.lineWidth = 4
  c.stroke()
  circle(0, 0, r * 0.48, ink)
}
function machines() {
  if (pressMode === 3) {
    cog(100, 20, '#a79bff')
    circle(0, 0, 77, ink)
    for (let i = 0; i < 6; i++)
      circle(60 * cos((i * tau) / 6), 60 * sin((i * tau) / 6), 6, '#a79bff')
    nut(43)
    c.save()
    c.translate(160 * cos(angle), 160 * sin(angle))
    c.rotate(gearRotation())
    cog(60, 12, yellow)
    nut(33)
    c.restore()
  }
  if (pressMode === 4) {
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.ellipse(0, 0, 48 + i * 7, 31 + i * 3, angle + i * 0.45, 0, tau)
      c.strokeStyle = i % 2 ? pink : '#a79bff'
      c.lineWidth = 4
      c.stroke()
    }
    circle(0, 0, 34, '#000')
  }
  if (pressMode === 5) {
    c.save()
    c.rotate(time * 2.6)
    label('➜', 185, 0, 38, lime)
    c.restore()
  }
  if (pressMode === 7)
    for (let b of bumpers) {
      circle(b.x, b.y, 25, pink, 3)
      circle(b.x, b.y, 15, yellow, 3)
    }
  if (pressMode === 8)
    gates.forEach((b, i) => {
      circle(b.x, b.y, 30, i ? blue : pink)
      circle(b.x, b.y, 23, ink)
      label('↻', b.x, b.y, 30, 'white')
    })
  for (let arm of arms()) {
    c.save()
    c.rotate(arm.a)
    if (pressMode === 10) laser({ x: 0, y: 0 }, { x: R, y: 0 })
    else {
      c.fillStyle = yellow
      c.fillRect(0, -10, R - 2, 20)
      c.fillStyle = ink
      for (let i = 20; i < 230; i += 28) {
        c.beginPath()
        c.moveTo(i, -10)
        c.lineTo(i + 12, -10)
        c.lineTo(i + 2, 10)
        c.lineTo(i - 10, 10)
        c.fill()
      }
    }
    circle(0, 0, 20, 'white', 3)
    circle(0, 0, 8, ink)
    c.restore()
  }
}
function fracture() {
  phase = 'break'
  shatter = 0
  beep(66)
  $('run').disabled = true
  shards = Array.from({ length: 34 }, (_, i) => ({
    a: (i * tau) / 34,
    v: 65 + random() * 180,
    w: random() * 6 - 3,
  }))
}
function brokenRing() {
  circle(0, 0, R, ink)
  for (let s of shards) {
    const r = R + s.v * shatter
    c.save()
    c.translate(r * cos(s.a), r * sin(s.a) + shatter * shatter * 180)
    c.rotate(s.a + s.w * shatter)
    c.fillStyle = 'white'
    c.fillRect(-6, -21, 12, 42)
    c.strokeStyle = ink
    c.lineWidth = 3
    c.strokeRect(-6, -21, 12, 42)
    c.restore()
  }
}
function monitor(ms) {
  if (
    document.hidden ||
    team ||
    goal !== Infinity ||
    items.length < 128 ||
    phase !== 'play'
  ) {
    slow = 0
    return
  }
  slow = Math.max(0, slow + (ms > 50 ? 1 : -2) * Math.min(ms, 120))
  if (slow >= 1200) fracture()
}

let party = [],
  fps = 0
function finish() {
  if (
    (!team || items.length) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    party = Array.from({ length: 90 }, (_, i) => ({
      x: random() * 540 - 270,
      y: -275 - random() * 260,
      vy: 250 + random() * 260,
      color: colors[i % 8],
      rotation: random() * tau,
    }))
  }

  if (!team && goal === Infinity) {
    const key = 'best' + pressMode
    if (items.length > +readSetting(key, 0)) saveSetting(key, items.length)
    updateHint()
  }
  phase = 'end'
  $('run').textContent = tr('replay')
  beep(980)
}

function circle(x, y, r, color, w = 0) {
  if (!(r > 0)) return
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
  if (w) {
    c.strokeStyle = ink
    c.lineWidth = w
    c.stroke()
  }
}
function line(a, b, color, w) {
  c.beginPath()
  c.moveTo(a.x, a.y)
  c.lineTo(b.x, b.y)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function label(txt, x, y, s, color = ink, width = 155) {
  c.fillStyle = color
  c.font = '900 ' + s + 'px v'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(txt, x, y, width)
}
function weapon(x, y) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.35)
  c.fillStyle = ink
  c.fillRect(-17, -11, 36, 14)
  c.fillRect(-14, 0, 10, 15)
  c.fillStyle = yellow
  c.fillRect(-14, -8, 30, 6)
  c.restore()
}
function draw() {
  const scale = canvas.width / 550
  c.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
  c.fillStyle = team ? '#ff92b4' : '#a79bff'
  c.fillRect(-275, -275, 550, 550)
  if (phase === 'break' || shatter > 0) brokenRing()
  else {
    circle(0, 3, R + 9, ink)
    circle(0, 0, R + 7, 'white', 4)
    circle(0, 0, R, ink)
  }
  for (let i = -225; i <= 225; i += 25)
    for (let j = -225; j <= 225; j += 25)
      if (len(i, j) < R) circle(i, j, 1.5, '#403e51')
  if (team && !gun)
    for (let p of items)
      for (let l of p.lines) {
        line(p, l, p.color, 3)
        circle(l.x, l.y, 5, p.color, 2)
      }
  if (mayhem()) {
    if (!finale && time >= 37) {
      c.globalAlpha = 0.34
      label(num(Math.ceil(mayhemDuration - time)), 0, 0, 140, yellow)
      c.globalAlpha = 1
    }
    for (const b of bullets)
      line(
        { x: b.x - b.vx * 0.042, y: b.y - b.vy * 0.042 },
        b,
        b.owner.color,
        4,
      )
    for (const p of items) {
      for (let i = 5; i > 0; i--) {
        c.globalAlpha = (6 - i) * 0.055
        circle(
          p.x - p.vx * i * 0.027,
          p.y - p.vy * i * 0.027,
          p.r - i * 2,
          p.color,
        )
      }
    }
    c.globalAlpha = 1
  }
  if (team) effects()
  for (let b of bullets) circle(b.x, b.y, 5, yellow)
  for (let p of particles) circle(p.x, p.y, p.life * 12, p.color)
  const dense = !shatter && !team && items.length > 3000
  if (dense) paintCrowd()
  const stride = shatter ? Math.ceil(items.length / 650) : 1
  for (let i = 0; !dense && i < items.length; i += stride) {
    let p = items[i]
    if (shatter) {
      circle(
        p.x * (1 + 2 * shatter) + p.vx * shatter,
        p.y * (1 + 2 * shatter) + p.vy * shatter + 200 * shatter * shatter,
        p.r,
        p.color,
      )
      continue
    }
    if (items.length > 1300) {
      circle(p.x, p.y, p.r, p.color)
      continue
    }
    circle(p.x, p.y, p.r, p.color, 1.5)
    if (team) {
      if (p.img) {
        c.save()
        circle(p.x, p.y, 21, 'white')
        c.clip()
        c.drawImage(p.img, p.x - 21, p.y - 21, 42, 42)
        c.restore()
      } else label(p.icon, p.x, p.y + 2, 29)
      let y = p.y > 190 ? p.y - 35 : p.y + 36,
        x = Math.max(-197, Math.min(197, p.x))
      let txt =
        (p.name || p.icon) +
        ' · ' +
        num(p.hp) +
        (mayhem() && !finale ? '  ★' + num(p.points) : '')
      c.font = '900 15px v'
      let w = Math.min(164, c.measureText(txt).width + 12)
      c.fillStyle = ink
      c.fillRect(x - w / 2, y - 11, w, 22)
      label(txt, x, y, 15, 'white')
      if (gun) {
        const width = Math.min(w - 6, 64)
        c.fillStyle = '#625d70'
        c.fillRect(x - width / 2, y + 9, width, 4)
        c.fillStyle = p.hp <= 3 ? pink : p.hp <= 5 ? yellow : lime
        c.fillRect(x - width / 2, y + 9, width * Math.min(1, p.hp / 10), 4)
      }
      if (p.shield) {
        c.strokeStyle = blue
        c.lineWidth = 4
        c.beginPath()
        c.arc(p.x, p.y, 29, 0, tau)
        c.stroke()
      }
      if (p === carrier) {
        circle(p.x + 20, p.y - 16, 16, pink, 2)
        label(num(Math.ceil(fuse - time)), p.x + 20, p.y - 16, 19)
      }
      if (p.shots) weapon(p.x + 19, p.y + 9)
    } else circle(p.x - p.r * 0.3, p.y - p.r * 0.38, p.r * 0.19, '#ffffffbc')
  }
  if (mayhem()) mayhemOverlay()
  if (!team && !shatter) machines()
  let info = team
    ? lang === 'fa'
      ? num(items.length) + ' ' + tr('active')
      : tr('active') + ' · ' + num(items.length)
    : goal === Infinity
      ? countText(items.length) + ' ∞'
      : num(items.length) + ' / ' + countText(goal)
  if (phase === 'end') {
    info = team
      ? items.length
        ? tr('won') + ' · ' + (items[0].name || items[0].icon)
        : tr('tied')
      : tr(shatter ? 'over' : 'reached') + ' ' + countText(items.length)
    c.fillStyle = '#191823bb'
    c.fillRect(-275, -275, 550, 550)
    for (let bit of party) {
      c.save()
      c.translate(bit.x, bit.y)
      c.rotate(bit.rotation)
      c.fillStyle = bit.color
      c.fillRect(-4, -7, 8, 14)
      c.restore()
    }
    if (!team || items.length) label('🏆', 0, -56, 50)
    label(info, 0, 9, 30, lime, 440)
  }
  if (mayhem() && phase !== 'end')
    info =
      mayhemStage() +
      (finale
        ? ''
        : ' · ' + num(Math.ceil(mayhemDuration - time)) + ' ' + tr('seconds'))
  const message =
    mayhem() && !finale
      ? info
      : info + ' · ' + num(Math.floor(time)) + ' ' + tr('seconds')
  if (canvas.height > canvas.width)
    window.drawPortrait?.(
      c,
      $('title').textContent,
      currentModes()[team ? battleMode : pressMode][0],
      message,
    )
  if ($('status').textContent !== message) $('status').textContent = message
  if (!team && goal === Infinity) {
    const meter = $('meter')
    meter.textContent = (fps ? num(Math.round(fps)) : '—') + ' FPS'
    meter.classList.toggle('hot', slow > 100)
  }
}
let last = 0,
  acc = 0
function frame(t) {
  if (phase === 'end' && party.length) {
    const dt = Math.min(0.05, (t - last) / 1000)
    for (const bit of party) {
      bit.y += bit.vy * dt
      bit.rotation += dt * 5
    }
    party = party.filter((bit) => bit.y < 290)
    draw()
  }
  if (phase === 'break') {
    shatter += Math.min(0.06, (t - last) / 1000)
    if (shatter > 1.15) {
      finish()
      $('run').disabled = false
    }
    draw()
  }
  if (phase === 'play') {
    if (last && t > last)
      fps = fps ? fps * 0.92 + (0.08 * 1000) / (t - last) : 1000 / (t - last)
    monitor(t - last)
    acc +=
      Math.min(0.06, (t - last) / 1000) *
      (mayhem() ? 1 : Number($('speed').value))
    const step = !team && items.length > 4000 ? 1 / 60 : 1 / 120
    const started = performance.now()
    while (acc >= step && phase === 'play') {
      acc -= step
      time += step
      blasts = blasts.filter((b) => b.until > time)
      for (let p of particles) {
        p.x += p.vx * step
        p.y += p.vy * step
        p.life -= step
      }
      particles = particles.filter((p) => p.life > 0)
      if (team) battle(1 / 120)
      else crush(step)
      if (!team && performance.now() - started > 18) {
        acc = 0
        break
      }
    }
    draw()
  }
  last = t
  requestAnimationFrame(frame)
}
// Draw every small ball into one reusable pixel buffer instead of issuing
// tens of thousands of canvas paths. Canvas handles the final scaling.
const crowd = document.createElement('canvas')
crowd.width = crowd.height = 550
const raster = crowd.getContext('2d'),
  image = raster.createImageData(550, 550)
const pixels = new Uint32Array(image.data.buffer)
const palette = colors.map((color) => {
  raster.fillStyle = color
  raster.fillRect(0, 0, 1, 1)
  return new Uint32Array(raster.getImageData(0, 0, 1, 1).data.buffer)[0]
})
function paintCrowd() {
  pixels.fill(0)
  const radius = items.length > 36000 ? 1 : items.length > 12000 ? 2 : 3
  for (let p of items) {
    const at = (275 + Math.round(p.y)) * 550 + 275 + Math.round(p.x)
    const color = palette[p.g % 8]
    for (let y = -radius; y <= radius; y++) {
      const half = radius - (Math.abs(y) === radius ? 1 : 0)
      for (let x = -half; x <= half; x++) pixels[at + y * 550 + x] = color
    }
  }
  raster.putImageData(image, 0, 0)
  c.drawImage(crowd, -275, -275)
}

onhashchange = route
route()
requestAnimationFrame(frame)
