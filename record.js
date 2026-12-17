// Only the game canvas and a dedicated Web Audio output enter the recording.
;(() => {
  const labels = {
    backup: [
      'نسخهٔ اصلی MP4 با صدای Opus آماده است.',
      'Original MP4 with Opus audio available.',
      'Доступен исходный MP4 со звуком Opus.',
    ],
    preview: ['پخش', 'Preview', 'Смотреть'],
    close: ['بستن', 'Close', 'Закрыть'],
    start: ['ضبط بازی', 'Record game', 'Записать игру'],
    stop: ['پایان ضبط', 'Stop recording', 'Остановить'],
    save: ['ذخیرهٔ MP4', 'Save MP4', 'Скачать MP4'],
    shape: ['قاب ویدئو', 'Video format', 'Формат видео'],
    quality: ['وضوح تصویر', 'Resolution', 'Разрешение'],
    warning: [
      'متن رمز خیالی در فیلم دیده می‌شه.',
      'Your fictional password appears in the video.',
      'Вымышленный пароль будет виден в записи.',
    ],
    silent: ['صدا خاموشه', 'Sound is off', 'Звук выключен'],
    error: [
      'ضبط نشد. مرورگر به‌روز دیگری رو امتحان کن.',
      'Recording failed. Try another modern browser.',
      'Ошибка записи. Попробуйте другой современный браузер.',
    ],
    wait: ['در حال آماده‌سازی…', 'Preparing…', 'Обработка…'],
  }
  const t = (k) => labels[k][languages.indexOf(lang)]
  const bar = document.createElement('div')
  bar.className = 'recbar'
  bar.innerHTML =
    '<button type="button"></button><a hidden></a><output></output>'
  const [button, save, note] = bar.children
  const clips = new Map()
  const preview = document.createElement('button')
  preview.className = 'watch'
  save.before(preview)
  const viewer = document.createElement('dialog')
  viewer.className = 'movie'
  viewer.innerHTML =
    '<video playsinline controls></video><form method="dialog"><button></button></form>'
  document.body.append(viewer)
  const video = viewer.querySelector('video')
  viewer.onclose = () => {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  preview.onclick = () => {
    if (phase === 'play') toggle()
    video.src = clips.get(location.hash).url
    viewer.showModal()
    video.play().catch(() => {})
  }

  let wide = readSetting('shape') !== 'portrait',
    size = Number(readSetting('quality')) === 720 ? 720 : 1080
  const settings = document.createElement('div')
  settings.className = 'filmOptions'
  settings.innerHTML =
    '<button type="button" dir="ltr"></button><button type="button" dir="ltr"></button>'
  button.after(settings)
  const [shape, quality] = settings.children
  shape.onclick = () => {
    wide = !wide
    saveSetting('shape', wide ? 'square' : 'portrait')
    render()
  }
  quality.onclick = () => {
    size = size === 720 ? 1080 : 720
    saveSetting('quality', size)
    render()
  }
  window.drawPortrait = (ctx, title, mode, status) => {
    ctx.save()
    const unit = ctx.canvas.width / 1080
    ctx.setTransform(unit, 0, 0, unit, 0, 0)
    ctx.fillStyle = '#faf8ef'
    ctx.fillRect(0, 0, 1080, 420)
    ctx.fillRect(0, 1500, 1080, 420)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = ink
    ctx.font = '900 67px v,Arial,sans-serif'
    ctx.fillText(title, 540, 218, 956)
    ctx.font = '800 42px v,Arial,sans-serif'
    ctx.fillText(mode, 540, 326, 920)
    ctx.fillStyle = lime
    ctx.strokeStyle = ink
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.roundRect(74, 1570, 932, 117, 34)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = ink
    ctx.fillText(status, 540, 1631, 872)
    ctx.font = '900 40px Arial'
    ctx.fillText('FUN  ✦  JX3', 540, 1776)
    ctx.restore()
  }
  let current = null,
    failed = false
  function render() {
    const active = current && !current.stopping
    shape.title = t('shape')
    quality.title = t('quality')
    shape.textContent = wide ? '1:1' : '9:16'
    shape.dataset.tall = String(!wide)
    quality.textContent = size + 'p'
    settings.hidden = !!current
    button.disabled = !!current && !active
    button.classList.toggle('active', !!active)
    const seconds = active
      ? Math.floor((performance.now() - current.start) / 1000)
      : 0
    button.textContent = active
      ? t('stop') +
        ' · ' +
        Math.floor(seconds / 60) +
        ':' +
        String(seconds % 60).padStart(2, '0')
      : t('start')
    const clip = clips.get(location.hash)
    save.hidden = !clip || !!current
    preview.hidden = save.hidden
    preview.textContent = '▷ ' + t('preview')
    viewer.querySelector('button').textContent = t('close')
    if (clip) {
      save.href = clip.url
      save.download = clip.name
      save.textContent = '↓ ' + t('save')
    } else save.removeAttribute('href')
    note.textContent = failed
      ? t('error')
      : current?.stopping
        ? t('wait')
        : [
            !current && clip?.backup ? t('backup') : '',
            muted ? t('silent') : '',
            location.hash === '#password' ? t('warning') : '',
          ]
            .filter(Boolean)
            .join(' · ')
  }
  // Password Panic uses DOM controls. Paint the same active puzzle state without
  // recording the browser, cursor, keyboard or other windows.
  function puzzleFrame(ctx) {
    ctx.save()
    const unit = ctx.canvas.width / 1080
    ctx.setTransform(
      unit,
      0,
      0,
      unit,
      0,
      (ctx.canvas.height - ctx.canvas.width) / 2,
    )
    ctx.fillStyle = '#faf8ef'
    ctx.fillRect(0, 0, 1080, 1080)
    ctx.textAlign = 'center'
    ctx.direction = lang === 'fa' ? 'rtl' : 'ltr'
    function text(value, y, size, width = 900) {
      ctx.font = '800 ' + size + 'px v,Arial,sans-serif'
      ctx.fillStyle = ink
      ctx.fillText(value, 540, y, width)
    }
    function box(x, y, w, h, fill) {
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, 26)
      ctx.fillStyle = fill
      ctx.fill()
      ctx.lineWidth = 6
      ctx.strokeStyle = ink
      ctx.stroke()
    }
    text(tr('puzzle'), 110, 63)
    box(50, 160, 980, 860, 'white')
    text($('score').textContent, 245, 43)
    box(105, 285, 870, 36, '#faf8ef')
    const n = $('progress').value
    if (n) {
      ctx.fillStyle = lime
      ctx.fillRect(119, 292, (842 * n) / 50, 22)
    }
    box(105, 370, 870, 250, '#faf8ef')
    ctx.save()
    ctx.direction = 'ltr'
    ctx.textAlign = 'left'
    ctx.fillStyle = ink
    ctx.font = 'bold 35px monospace'
    const chars = Array.from(field.value)
    const lines = []
    let line = ''
    for (const ch of chars.slice(-180)) {
      if (ch === '\n' || ctx.measureText(line + ch).width > 800) {
        lines.push(line)
        line = ''
      }
      if (ch !== '\n') line += ch
    }
    lines.push(line)
    lines.slice(-5).forEach((l, i) => ctx.fillText(l, 135, 420 + 43 * i, 805))
    ctx.restore()
    box(105, 660, 870, 300, n === 50 ? lime : '#ffe08a')
    text($('task').textContent, 738, 46, 795)
    const words = $('demand').textContent.split(' ')
    ctx.font = '800 31px v,Arial,sans-serif'
    let row = '',
      y = 800
    for (const word of words) {
      if (ctx.measureText(row + ' ' + word).width > 790) {
        text(row, y, 31, 790)
        row = ''
        y += 44
      }
      row += (row ? ' ' : '') + word
    }
    text(row, y, 31, 790)
    if (!$('numeric').hidden) text($('numeric').textContent, 932, 30)
    ctx.restore()
  }
  function detach(session) {
    clearInterval(session.timer)
    session.silence?.stop()
    session.stream?.getTracks().forEach((track) => track.stop())
    window.funAudioTap = null
    if (session.surface === canvas && canvas.width !== 0) {
      canvas.width = canvas.height = 1080
      // A rendering error must never prevent the recording from being saved.
      if (!$('game').hidden)
        try {
          draw()
        } catch (e) {
          console.error(e)
        }
    }
  }
  function release() {
    current = null
    render()
  }
  function stop() {
    if (!current || current.stopping) return
    current.stopping = true
    clearInterval(current.timer)
    const session = current
    session.watch = setTimeout(() => complete(session), 5000)
    try {
      if (session.recorder.state !== 'inactive') session.recorder.stop()
    } catch (e) {
      console.error(e)
      complete(session)
    }
    render()
  }
  async function complete(session) {
    if (session !== current || session.completing) return
    session.completing = true
    session.stopping = true
    clearTimeout(session.watch)
    let timeout
    try {
      detach(session)
      render()
      const { key, chunks } = session
      if (session.error || !chunks.length) throw Error('No media')
      const source = new Blob(chunks, {
        type: chunks[0].type || session.recorder.mimeType,
      })
      session.chunks = []
      let blob = source,
        backup = false
      if (!session.native) {
        try {
          const exportVideo = async () => {
            const { finalize } = await import('./export.js?v=6')
            return finalize(source)
          }
          blob = await Promise.race([
            exportVideo(),
            new Promise((_, reject) => {
              timeout = setTimeout(
                () => reject(Error('MP4 processing timed out')),
                30000,
              )
            }),
          ])
        } catch (e) {
          if (!source.type.startsWith('video/mp4')) throw e
          console.warn(e)
          backup = true
        }
      }
      const prior = clips.get(key)
      if (prior) URL.revokeObjectURL(prior.url)
      clips.set(key, {
        backup,
        url: URL.createObjectURL(blob),
        name: 'FUN-' + key.slice(1) + '-' + Date.now() + '.mp4',
      })
    } catch (e) {
      console.error(e)
      failed = true
    } finally {
      clearTimeout(timeout)
      release()
    }
  }
  button.onclick = () => {
    if (current) return stop()
    failed = false
    const key = location.hash
    const session = { key, start: performance.now(), chunks: [] }
    try {
      const puzzle = key === '#password'
      const surface = (session.surface = puzzle
        ? document.createElement('canvas')
        : canvas)
      surface.width = size
      surface.height = wide ? size : (size * 16) / 9
      const ctx = surface.getContext('2d', { alpha: false })
      function paint() {
        if (key !== location.hash) return
        if (puzzle) {
          puzzleFrame(ctx)
          if (!wide)
            window.drawPortrait(
              ctx,
              tr('puzzle'),
              'FUN',
              $('score').textContent,
            )
        } else if (phase !== 'play' && phase !== 'break') draw()
      }
      if (!audio) audio = new AudioContext()
      audio.resume()
      const stream = (session.stream = surface.captureStream(30))
      const tap = (window.funAudioTap = audio.createMediaStreamDestination())
      // Keep audio timestamps continuous even between sparse game effects.
      const silence = (session.silence = audio.createConstantSource())
      silence.offset.value = 0
      silence.connect(tap)
      silence.start()
      stream.addTrack(tap.stream.getAudioTracks()[0])
      const mimeType = [
        'video/mp4;codecs=avc1.42E028,mp4a.40.2',
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4;codecs=avc1,opus',
        'video/mp4;codecs=avc1',
        'video/webm;codecs=vp8,opus',
      ].find((m) => MediaRecorder.isTypeSupported(m))
      if (!mimeType) throw Error('No supported encoder')
      session.native = mimeType.includes('mp4a')
      const rec = (session.recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond:
          (size === 720 ? 3200000 : 5500000) * (wide ? 1 : 1.4),
        audioBitsPerSecond: 160000,
      }))
      rec.ondataavailable = (e) => {
        if (e.data.size) session.chunks.push(e.data)
      }
      rec.onerror = () => {
        session.error = true
        stop()
      }
      rec.onstop = () => complete(session)
      rec.start(1000)
      current = session
      if (!puzzle) draw()
      paint()
      let previous = 0
      session.timer = setInterval(
        () => {
          paint()
          const elapsed = Math.floor((performance.now() - session.start) / 1000)
          if (elapsed !== previous) {
            previous = elapsed
            render()
          }
        },
        puzzle ? 100 : 400,
      )
      render()
    } catch (e) {
      console.error(e)
      failed = true
      detach(session)
      release()
    }
  }
  function place() {
    if (viewer.open) viewer.close()
    stop()
    failed = false
    const host = location.hash === '#password' ? $('puzzle') : $('game')
    host.querySelector('.bar').after(bar)
    render()
  }
  addEventListener('hashchange', place)
  addEventListener('pagehide', stop)
  $('language').addEventListener('change', render)
  $('sound').addEventListener('click', render)
  place()
})()
