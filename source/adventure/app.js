// Adventure Islands shell: the tabs, the three 3D places (map, island, workshop) and the journal.
import * as T from 'three'
import * as A from './art.js'
import * as K from './mech.js'
import * as G from './progress.js'
import { MapScene, ExploreScene } from './world.js'
import { Bench } from './bench.js'
import { MachineView } from './parts3d.js'
import { journalHTML } from './journal.js'
import { A as C1 } from './content-a.js'
import { B as C2 } from './content-b.js'
import { C as C3 } from './content-c.js'
import { play, sound } from './audio.js'
import { CSS } from './style.js'

const $ = id => document.getElementById(id)
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

export function startAdventure(host) {
  const s = host.save
  const adv = G.ensure(s)
  const content = [...C1, ...C2, ...C3]
  A.quality.flat = host.flat
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const style = document.createElement('style')
  style.textContent = CSS
  document.head.append(style)
  const header = document.querySelector('header')
  header.insertAdjacentHTML('beforeend', '<span id="advHead"><button id="advStars"></button><button id="advGear">⚙</button></span>')
  header.insertAdjacentHTML('afterend', `<div id="adv" hidden>
    <div id="advStage"><div id="advHud"></div></div>
    <div id="advPanel"></div>
    <div id="advJournal"></div>
  </div>`)
  document.body.insertAdjacentHTML('beforeend', `<nav id="tabs" aria-label="Main"></nav><dialog id="advDlg"></dialog><p id="toast" role="status" hidden></p>`)

  const stage = $('advStage'), hud = $('advHud'), panel = $('advPanel'), journal = $('advJournal'), dlg = $('advDlg')
  const size = { w: 1, h: 1, aspect: 1 }
  const thumbs = new Map()
  const input = { x: 0, y: 0 }, keys = new Set()
  let mode = null, scene = null, time = 0, slow = 0, installer = null

  const app = {
    host, adv, content, openEntry: null,
    get active() { return mode !== null },
    get mode() { return mode },
    lang: () => s.l,
    tr: (a, b) => (s.l === 2 ? a + ' · ' + b : s.l ? b : a),
    save: () => { host.store(); head() },
    calm: () => !!adv.calm || reduced.matches,
    panel: () => drawPanel(),
    meter: text => { const m = $('meter'); if (m) m.textContent = text },
    frame, open, close, setLanguage, refresh,
  }
  host.calm = app.calm
  const tr = app.tr
  const pair = (line, i = 0) => { const f = line.split('|'); return tr(f[i], f[i + 1]) }
  sound.on = adv.sound !== false

  // ---------- chrome ----------
  function applyLook() {
    document.body.classList.toggle('light', adv.theme !== 'dark')
    A.quality.low = adv.quality === 'low'
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', adv.theme === 'dark' ? '#102435' : '#e9f6ff')
  }
  function head() {
    $('advStars').textContent = '★ ' + G.totalStars(adv)
    $('advStars').setAttribute('aria-label', tr('Stars: open journal', '星星：打开图鉴'))
    $('advGear').setAttribute('aria-label', tr('Settings', '设置'))
  }
  function tabs() {
    const two = (a, b) => (s.l === 2 ? `${a}<br>${b}` : esc(tr(a, b)))
    const list = [['map', '🗺️', two('Map', '地图')], ['island', '🏝️', two('Island', '小岛')], ['bench', '🛠️', two('Workshop', '工坊')], ['play', '🎯', two('Missions', '关卡')], ['journal', '📘', two('Journal', '图鉴')]]
    const current = mode || 'play'
    $('tabs').innerHTML = list.map(([id, icon, name]) => `<button data-tab="${id}" class="${current === id ? 'on' : ''}" ${current === id ? 'aria-current="page"' : ''}><span class="ic">${icon}</span><span class="nm">${name}</span></button>`).join('')
    $('tabs').querySelectorAll('button').forEach(b => (b.onclick = () => { play('tap'); open(b.dataset.tab) }))
    liftTabs()
  }
  // Keep the tab bar clear of any floating toolbar that sits over the bottom of the screen.
  function liftTabs() {
    const nav = $('tabs')
    nav.style.paddingBottom = ''
    if (dlg.open) return
    let lift = 0
    nav.querySelectorAll('button').forEach(l => {
      const b = l.getBoundingClientRect()
      for (const pt of [[b.left + b.width / 2, b.top + b.height / 2], [b.right - 6, b.top + 6]]) {
        const el = document.elementFromPoint(pt[0], pt[1])
        if (el && !nav.contains(el) && el !== document.body && el !== document.documentElement) {
          const o = el.getBoundingClientRect()
          if (o.height && o.height < innerHeight * 0.5 && getComputedStyle(el).position === 'fixed') lift = Math.max(lift, innerHeight - o.top + 8)
        }
      }
    })
    lift = Math.min(lift, 180)
    if (lift) nav.style.paddingBottom = `calc(${lift}px + env(safe-area-inset-bottom))`
    document.documentElement.style.setProperty('--tabs', nav.offsetHeight + 'px')
  }
  const toast = text => {
    const t = $('toast')
    t.textContent = text
    t.hidden = false
    clearTimeout(toast.id)
    toast.id = setTimeout(() => (t.hidden = true), 3200)
  }
  function popup(html, after) {
    dlg.innerHTML = `<button class="x" aria-label="${tr('Close', '关闭')}">✕</button>${html}`
    dlg.querySelector('.x').onclick = () => dlg.close()
    if (!dlg.open) dlg.showModal()
    after?.()
  }

  // ---------- modes ----------
  function leaveScene() {
    scene?.dispose()
    scene = null
    hud.innerHTML = ''
    panel.innerHTML = ''
    input.x = input.y = 0
    keys.clear()
  }
  function close() {
    if (mode === null) return
    leaveScene()
    mode = null
    $('adv').hidden = true
    document.body.classList.remove('advOn')
    host.restoreRenderer()
  }
  // Without WebGL the sea map and the island become pages of buttons. The goals stay the same.
  function flatPage() {
    const badges = s.badges || []
    if (mode === 'map') {
      journal.innerHTML = `<section class="card"><h2>${tr('Adventure Islands', '冒险群岛')}</h2><p>${tr('This browser cannot draw 3D, so here is the list of islands.', '此浏览器无法显示3D，下面是岛屿列表。')}</p></section>` + G.JOURNEY.map(w => {
        const c = content[w], openIt = G.unlocked(adv, w, badges), n = G.stars(adv, w)
        return `<section class="card"><h3>${openIt ? '★'.repeat(n) + '☆'.repeat(4 - n) : '🔒'} ${esc(pair(c.name))}</h3><p>${esc(pair(c.story))}</p>${openIt ? `<div class="row"><button data-flat="island:${w}">${tr('Go ashore', '登岛')}</button><button data-flat="bench:${w}">${tr('Workshop', '工坊')}</button><button data-flat="play:${w}">${tr('Missions', '关卡')}</button></div>` : ''}</section>`
      }).join('')
    } else {
      const w = adv.at, c = content[w], found = adv.cogs[w] || [], read = adv.notes[w] || []
      const places = [tr('Look under the dock', '查看码头下面'), tr('Search behind the hut', '搜查小屋后面'), tr('Peek near the big landmark', '看看大地标旁边')]
      journal.innerHTML = `<section class="card"><h2>${esc(pair(c.name))}</h2><p>${esc(pair(c.story))}</p><p>⚙ ${found.length}/3 · 📜 ${read.length}/5 · ★ ${G.stars(adv, w)}/4</p><div class="row">${places.map((t, i) => `<button data-cog="${i}" ${found.includes(i) ? 'disabled' : ''}>${found.includes(i) ? '⚙ ✓' : esc(t)}</button>`).join('')}</div></section>` +
        c.notes.map((n, i) => `<section class="card">${read.includes(i) ? `<p>📜 ${esc(pair(n))}</p>` : `<button data-note="${i}">${tr('Read sign ', '阅读路牌 ')}${i + 1}</button>`}</section>`).join('') +
        `<div class="row"><button data-flat="bench:${w}">${tr('Workshop', '工坊')}</button><button data-flat="play:${w}">${tr('Missions', '关卡')}</button></div>`
    }
  }
  journal.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b || !host.flat) return
    const d = b.dataset
    if (d.flat) { const [to, w] = d.flat.split(':'); open(to, +w) }
    else if (d.cog != null) { if (G.add(adv.cogs, adv.at, +d.cog)) { play('cog'); app.save() } flatPage() }
    else if (d.note != null) { if (G.add(adv.notes, adv.at, +d.note)) app.save(); flatPage() }
  })
  function open(next, arg) {
    if (next === 'play') { close(); host.playWorld(arg); tabs(); return }
    if (arg != null) adv.at = arg
    const badges = s.badges || []
    if ((next === 'island' || next === 'bench') && !G.unlocked(adv, adv.at, badges)) { toast(tr('That island is still locked.', '这座岛还没开启。')); adv.at = G.JOURNEY[0] }
    if (mode === null) host.takeRenderer(stage)
    leaveScene()
    mode = next
    $('adv').hidden = false
    document.body.classList.add('advOn')
    const paged = host.flat && (mode === 'map' || mode === 'island')
    $('adv').dataset.mode = paged ? 'journal' : mode
    journal.innerHTML = ''
    if (paged) { flatPage(); head(); tabs(); host.store(); window.scrollTo(0, 0); return }
    if (mode === 'map') { scene = new MapScene(host, adv); scene.refresh(adv, badges); mapHud() }
    if (mode === 'island') { scene = new ExploreScene(host, adv.at, adv); islandHud(); if (!adv.seen.island) coach('island') }
    if (mode === 'bench') { scene = new Bench(app, adv.at); drawPanel(); benchHud() }
    if (mode === 'journal') drawJournal()
    head(); tabs()
    host.store()
    window.scrollTo(0, 0)
    resize()
  }
  function coach(id) {
    adv.seen[id] = true
    host.store()
    toast(tr('Drag the stick or tap the ground to walk. Follow the orange arrow.', '拖动摇杆或点地面走路。跟着橙色箭头走。'))
  }

  // ---------- map ----------
  let chosen = null
  function mapHud() {
    chosen = adv.at
    hud.innerHTML = `<div id="pins">${G.JOURNEY.map(w => `<button class="pin" data-pin="${w}" hidden></button>`).join('')}</div>
      <div class="mapTitle"><small>${tr('Adventure Islands', '冒险群岛')}</small><b>${tr('Sail, build, fix and invent', '出海、组装、修理、发明')}</b></div>
      <div id="mapCard"></div>`
    hud.querySelectorAll('.pin').forEach(b => (b.onclick = () => choose(+b.dataset.pin)))
    mapCard()
  }
  function mapCard() {
    const w = chosen, i = G.JOURNEY.indexOf(w), c = content[w], n = G.stars(adv, w), badges = s.badges || []
    const unlocked = G.unlocked(adv, w, badges)
    const sailing = !!scene.voyage
    $('mapCard').innerHTML = `<div class="nav2"><button data-step="-1" ${i === 0 ? 'disabled' : ''} aria-label="${tr('Previous island', '上一座岛')}">‹</button>
      <div><small>${tr('Island', '岛屿')} ${i + 1} / 13</small><h2>${esc(pair(c.name))}</h2><span class="st">${unlocked ? '★'.repeat(n) + '☆'.repeat(4 - n) : '🔒'}</span></div>
      <button data-step="1" ${i === 12 ? 'disabled' : ''} aria-label="${tr('Next island', '下一座岛')}">›</button></div>
      <p>${esc(unlocked ? pair(c.story) : tr(`Earn 2 ★ on ${c && content[G.JOURNEY[i - 1]].name.split('|')[0]} to open this island.`, `在${content[G.JOURNEY[i - 1]]?.name.split('|')[1]}获得2颗星即可开启。`))}</p>
      ${unlocked ? `<div class="row"><button class="go" data-go="island" ${sailing ? 'disabled' : ''}>${sailing ? tr('Sailing…', '航行中……') : tr('Go ashore', '登岛')}</button><button data-go="bench">${tr('Workshop', '工坊')}</button><button data-go="play">${tr('Missions', '关卡')}</button></div>` : `<div class="row"><button class="go" data-back="1">${tr('Show me the open island', '带我去已开启的岛')}</button></div>`}`
    $('mapCard').querySelectorAll('[data-step]').forEach(b => (b.onclick = () => choose(G.JOURNEY[i + +b.dataset.step])))
    $('mapCard').querySelectorAll('[data-go]').forEach(b => (b.onclick = () => {
      adv.at = w
      const go = () => open(b.dataset.go, w)
      if (b.dataset.go === 'island') { scene.sail(i, go); if (mode === 'map') mapCard() } else go()
    }))
    const back = $('mapCard').querySelector('[data-back]')
    if (back) back.onclick = () => choose([...G.JOURNEY].reverse().find(x => G.unlocked(adv, x, badges)))
    hud.querySelectorAll('.pin').forEach(b => {
      const id = +b.dataset.pin, open = G.unlocked(adv, id, badges)
      b.textContent = (open ? '' : '🔒 ') + pair(content[id].name)
      b.classList.toggle('on', id === chosen)
    })
  }
  function choose(w) {
    if (scene.voyage) return
    chosen = w
    const i = G.JOURNEY.indexOf(w)
    if (G.unlocked(adv, w, s.badges || [])) {
      adv.at = w
      play('sail')
      scene.sail(i, () => { if (mode === 'map') mapCard() })
    } else scene.goal = i
    mapCard()
  }

  // ---------- island ----------
  function islandHud() {
    const c = content[scene.w]
    hud.innerHTML = `<div class="goal"><b>${esc(pair(c.name))}</b><span id="found"></span></div>
      <button class="home" data-act="recentre">${tr('Reset view', '回正')}</button>
      <div id="stick" role="application" aria-label="${tr('Walking stick', '行走摇杆')}"><i></i></div>
      <button id="act" hidden></button>`
    const stick = $('stick'), knob = stick.firstChild
    const move = e => {
      const b = stick.getBoundingClientRect(), r = b.width / 2
      let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r
      const d = Math.hypot(x, y)
      if (d > 1) { x /= d; y /= d }
      input.x = x; input.y = y
      knob.style.transform = `translate(${x * r * 0.55}px, ${y * r * 0.55}px)`
    }
    const stop = () => { input.x = input.y = 0; knob.style.transform = '' }
    stick.onpointerdown = e => { e.stopPropagation(); stick.setPointerCapture(e.pointerId); move(e) }
    stick.onpointermove = e => { if (stick.hasPointerCapture(e.pointerId)) move(e) }
    stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = stop
    hud.querySelector('[data-act=recentre]').onclick = () => (scene.yaw = 0)
    found()
  }
  function found() {
    const w = scene.w, el = $('found')
    if (el) el.textContent = `⚙ ${(adv.cogs[w] || []).length}/3 · 📜 ${(adv.notes[w] || []).length}/5 · ★ ${G.stars(adv, w)}/4`
  }
  const events = {
    cog(i) {
      const w = scene.w, before = G.stars(adv, w)
      if (!G.add(adv.cogs, w, i)) return
      play('cog')
      app.save(); scene.sync(adv); found()
      toast(G.stars(adv, w) > before ? tr('★ Explorer star earned!', '★ 获得探索星！') : tr(`Golden cog ${adv.cogs[w].length} of 3`, `金齿轮 ${adv.cogs[w].length} / 3`))
    },
    near(near) {
      const b = $('act')
      if (!b) return
      b.hidden = !near
      if (!near) return
      const label = { machine: '🔍 ' + tr('Look at the machine', '查看机器'), hut: '🛠️ ' + tr('Enter the workshop', '进入工坊'), gate: '🎯 ' + tr('Play the missions', '挑战关卡'), dock: '⛵ ' + tr('Sail to the map', '出海回地图'), sign: '📜 ' + tr('Read field note ', '阅读笔记 ') + ((near.i ?? 0) + 1) }[near.kind]
      b.textContent = label
      b.onclick = () => act(near)
    },
  }
  function act(near) {
    const w = scene.w, c = content[w]
    play('tap')
    if (near.kind === 'hut') return open('bench', w)
    if (near.kind === 'gate') return open('play', w)
    if (near.kind === 'dock') return open('map')
    if (near.kind === 'machine') {
      return popup(`<small>${esc(pair(c.name))}</small><h2>${esc(pair(c.machine))}</h2><p>${esc(pair(c.real))}</p><ul>${scene.view.machine.parts.filter(p => p.id !== 'frame').map(p => `<li><b>${esc(pair(c.parts[p.id]))}</b>: ${esc(pair(c.parts[p.id], 2))}</li>`).join('')}</ul><button class="go" id="toBench">${tr('Take it to the workshop', '到工坊动手')}</button>`, () => ($('toBench').onclick = () => { dlg.close(); open('bench', w) }))
    }
    if (near.kind === 'sign') {
      const before = G.stars(adv, w)
      if (G.add(adv.notes, w, near.i)) { app.save(); scene.sync(adv); found() }
      popup(`<small>${tr('Field note', '探索笔记')} ${near.i + 1} / 5</small><h2>📜 ${esc(pair(c.name))}</h2><p class="big">${esc(pair(c.notes[near.i]))}</p>${G.stars(adv, w) > before ? `<p class="starline">${tr('★ Explorer star earned!', '★ 获得探索星！')}</p>` : ''}<button class="go" id="gotit">${tr('Got it', '知道了')}</button>`, () => ($('gotit').onclick = () => dlg.close()))
    }
  }

  // ---------- workshop ----------
  function benchHud() {
    hud.innerHTML = `<button class="home" data-act="recentre">${tr('Reset view', '回正')}</button><button class="back" data-act="ashore">‹ ${tr('Island', '小岛')}</button>`
    hud.querySelector('[data-act=recentre]').onclick = () => { scene.yaw = 0.16; scene.pitch = 0.08; scene.zoom = 1; drawPanel() }
    hud.querySelector('[data-act=ashore]').onclick = () => open('island')
  }
  function thumb(w, id) {
    const key = w + id
    if (thumbs.has(key)) return thumbs.get(key)
    let url = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='
    if (!host.flat) {
      const sc = new T.Scene()
      sc.environment = host.env
      A.lamps(sc, { dir: [-2, 4, 6], power: 2 }).key.castShadow = false
      const view = new MachineView(K.machineFor(w))
      view.cfg = K.configure(view.machine)
      // Draw every part so shared positions are known, then keep only this one.
      view.build(view.cfg)
      view.update({ theta: 0.4, time: 0 })
      view.update({ theta: 0.4, time: 0 })
      for (const [k, e] of Object.entries(view.parts)) e.group.visible = k === id
      sc.add(view.root)
      sc.updateMatrixWorld(true)
      const boxed = new T.Box3()
      view.parts[id].group.traverse(o => { if (o.isMesh && o.visible) boxed.expandByObject(o) })
      if (!boxed.isEmpty()) {
        const c = boxed.getCenter(new T.Vector3()), r = Math.max(0.25, boxed.getSize(new T.Vector3()).length() / 2)
        const cam = new T.PerspectiveCamera(30, 1, 0.1, 100)
        cam.position.set(c.x + r * 1.1, c.y + r * 0.8, c.z + r * 3.4)
        cam.lookAt(c)
        url = host.snapshot(sc, cam, 128)
      }
      A.dispose(view.root); A.dispose(sc)
    }
    thumbs.set(key, url)
    return url
  }
  function drawPanel() {
    if (mode !== 'bench') return
    const keep = panel.scrollTop
    const focus = document.activeElement
    const focusKey = panel.contains(focus) ? [...focus.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${a.value}"]`).join('') : ''
    panel.innerHTML = scene.html(thumb)
    panel.scrollTop = keep
    if (scene.mode === 'hills' && scene.run) scene.drawHill(K.ride(scene.hill, scene.run.t))
    if (focusKey) panel.querySelector('button' + focusKey)?.focus({ preventScroll: true })
    head()
  }
  let drag = null, dragged = false
  panel.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-drag]')
    if (!b || mode !== 'bench') return
    drag = { id: b.dataset.part, x: e.clientX, y: e.clientY, moving: false, pointer: e.pointerId }
  })
  addEventListener('pointermove', e => {
    if (!drag || mode !== 'bench' || e.pointerId !== drag.pointer) return
    if (!drag.moving && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
      drag.moving = true
      scene.select(drag.id)
      stage.scrollIntoView({ block: 'nearest' })
    }
    if (drag.moving) {
      const b = stage.getBoundingClientRect()
      drag.near = scene.dragTo(e.clientX - b.left, e.clientY - b.top, size)
      drag.over = e.clientY < b.bottom && e.clientY > b.top
    }
  })
  const drop = e => {
    if (!drag || e.pointerId !== drag.pointer) return
    const d = drag
    drag = null
    if (!d.moving || mode !== 'bench') return
    dragged = true
    setTimeout(() => (dragged = false), 80)
    if (d.near && d.over) scene.fit(d.id)
    else { scene.showGhost(d.id); drawPanel() }
  }
  addEventListener('pointerup', drop)
  addEventListener('pointercancel', e => { drag = null })
  panel.addEventListener('click', e => {
    const b = e.target.closest('button')
    if (!b || mode !== 'bench' || dragged) return
    const d = b.dataset
    if (d.mode) { play('tap'); scene.setMode(d.mode); drawPanel() }
    else if (d.part) {
      if (scene.mode === 'build') { if (scene.selected === d.part) scene.fit(d.part); else scene.select(d.part) }
      else if (scene.mode === 'apart') scene.inspect(d.part)
      else if (scene.mode === 'fix') scene.accuse(d.part)
    } else if (d.fault != null) scene.startFault(+d.fault)
    else if (d.fix != null) scene.repair(+d.fix)
    else if (d.level != null) scene.setLevel(+d.level)
    else if (d.choice != null) scene.choose(+d.choice)
    else if (d.load != null) { scene.startLoading(+d.load); drawPanel() }
    else if (d.seat != null) scene.seat(+d.seat)
    else if (d.act === 'fit') scene.fit(scene.selected)
    else if (d.act === 'restart') scene.restart()
    else if (d.act === 'remove') scene.remove(scene.selected)
    else if (d.act === 'putback') scene.putBack()
    else if (d.act === 'power') { scene.motor = !scene.motor; play('tap'); drawPanel() }
    else if (d.act === 'test') scene.runTest()
    else if (d.act === 'ride') scene.startRide()
    else if (d.act === 'tour') { scene.startTour(); if (scene.tour) stage.scrollIntoView({ block: 'nearest' }) }
    else if (d.act === 'roll') scene.rideHill()
    else if (d.hill != null) scene.setHill(+d.hill)
    else if (d.act === 'zoom') { scene.zoom = scene.zoom > 1 ? 1 : 1.5; drawPanel() }
  })
  panel.addEventListener('input', e => { if (e.target.dataset.act === 'explode') scene.explode((e.target.value / 100) * 0.55) })

  // ---------- journal ----------
  function drawJournal() {
    journal.innerHTML = journalHTML(app)
  }
  journal.addEventListener('click', e => {
    const b = e.target.closest('button')
    const sum = e.target.closest('summary')
    if (sum) app.openEntry = sum.parentElement.open ? null : +sum.parentElement.dataset.isle
    if (!b) return
    const d = b.dataset
    if (d.outfit != null) { adv.outfit = +d.outfit; host.store(); play('fit'); drawJournal() }
    else if (d.quiz) {
      const [w, i, k] = d.quiz.split('-').map(Number), f = content[w].quiz[i].split('|')
      if (k === 0) { G.add(adv.quiz, w, i); app.save(); play('win'); b.className = 'right'; b.parentElement.querySelectorAll('button').forEach(x => (x.disabled = true)); b.parentElement.querySelector('.why').textContent = '★ ' + tr(f[8], f[9]) }
      else { play('no'); b.disabled = true; b.className = 'wrong'; b.parentElement.querySelector('.why').textContent = tr('Not quite. Try another.', '不太对，再试一个。') }
    } else if (d.act === 'export') host.exportSave()
    else if (d.act === 'import') $('advFile').click()
  })
  journal.addEventListener('change', async e => {
    if (e.target.id !== 'advFile') return
    const ok = await host.importSave(e.target.files[0])
    toast(ok ? tr('Progress restored.', '进度已恢复。') : tr('That file is not a progress backup.', '这个文件不是进度备份。'))
    head(); drawJournal()
  })

  // ---------- settings and welcome ----------
  function settings() {
    const seg = (name, value, list) => `<div class="set"><b>${name}</b><div class="row">${list.map(([v, label]) => `<button data-set="${value}:${v}" class="${String(adv[value] ?? list[0][0]) === v ? 'on' : ''}">${label}</button>`).join('')}</div></div>`
    popup(`<h2>${tr('Settings', '设置')}</h2>
      ${seg(tr('Look', '外观'), 'theme', [['light', tr('Bright', '明亮')], ['dark', tr('Night', '夜晚')]])}
      ${seg(tr('Graphics', '画质'), 'quality', [['auto', tr('Full', '精细')], ['low', tr('Light (older phones)', '流畅（旧手机）')]])}
      ${seg(tr('Sound', '声音'), 'sound', [['true', tr('On', '开')], ['false', tr('Off', '关')]])}
      ${seg(tr('Motion', '动效'), 'calm', [['false', tr('Lively', '活泼')], ['true', tr('Calm', '舒缓')]])}
      ${seg(tr('Islands (for grown-ups)', '岛屿（家长设置）'), 'open', [['false', tr('Unlock step by step', '逐步解锁')], ['true', tr('Open all', '全部开启')]])}
      <div class="row">${installer ? `<button class="go" id="install">${tr('Install as an app', '安装为应用')}</button>` : ''}<button id="labs">${tr('10 engineering labs', '10个工程实验室')}</button></div>
      <p class="fine">${tr('No ads, no accounts, no tracking. On iPhone: Share, then Add to Home Screen.', '无广告、无账号、无追踪。iPhone：点“分享”，再选“添加到主屏幕”。')}</p>`, () => {
      dlg.querySelectorAll('[data-set]').forEach(b => (b.onclick = () => {
        const [key, v] = b.dataset.set.split(':')
        adv[key] = v === 'true' ? true : v === 'false' ? false : v
        sound.on = adv.sound !== false
        host.store(); applyLook(); play('tap')
        const again = mode
        settings()
        if (again && (key === 'quality' || key === 'open')) open(again)
        if (key === 'quality') host.setQuality(adv.quality === 'low')
      }))
      const i = $('install')
      if (i) i.onclick = () => { installer.prompt(); installer = null; dlg.close() }
      $('labs').onclick = () => { dlg.close(); close(); host.openLabs() }
    })
  }
  function welcome() {
    popup(`<div class="hello">🧭</div><h2>Adventure Islands · 冒险群岛</h2><p>${'Meet Pip, a young engineer. Thirteen islands have broken machines. Explore, rebuild and fix them.'}</p><p>认识小工程师 Pip。十三座岛上的机器坏了，去探索、组装、修好它们。</p>
      <div class="row"><button data-lang="0">English</button><button data-lang="1">简体中文</button><button data-lang="2">EN + 中文</button></div>`, () => {
      dlg.querySelectorAll('[data-lang]').forEach(b => (b.onclick = () => { host.setLanguage(+b.dataset.lang); dlg.close(); play('win') }))
    })
    adv.welcomed = true
    host.store()
  }
  $('advGear').onclick = settings
  $('advStars').onclick = () => open('journal')

  function setLanguage() {
    head(); tabs()
    if (host.flat && (mode === 'map' || mode === 'island')) flatPage()
    else if (mode === 'map') mapHud()
    else if (mode === 'island') { const near = scene.near; islandHud(); events.near(near) }
    else if (mode === 'bench') { scene.say = ''; benchHud(); drawPanel() }
    else if (mode === 'journal') drawJournal()
  }
  function refresh() { head(); if (mode === 'journal') drawJournal() }

  // ---------- pointer and keys on the 3D stage ----------
  let touch = null
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button, #stick, #mapCard')) return
    touch = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId }
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', e => {
    if (!touch || e.pointerId !== touch.id || !scene) return
    const dx = e.clientX - touch.x, dy = e.clientY - touch.y
    touch.x = e.clientX; touch.y = e.clientY
    if (Math.hypot(e.clientX - touch.sx, e.clientY - touch.sy) > 8) touch.moved = true
    if (!touch.moved) return
    if (mode === 'map') scene.drag(dy)
    else if (mode === 'island') scene.yaw -= dx * 0.007
    else if (mode === 'bench') scene.look(dx, dy)
  })
  stage.addEventListener('pointerup', e => {
    if (!touch || e.pointerId !== touch.id || !scene) return
    const t = touch
    touch = null
    const b = stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top
    if (t.moved) {
      if (mode === 'map') { const w = G.JOURNEY[Math.round(Math.max(0, Math.min(12, scene.goal)))]; chosen = w; mapCard() }
      return
    }
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2((x / size.w) * 2 - 1, -(y / size.h) * 2 + 1), scene.camera)
    if (mode === 'map') { const hit = scene.pick(ray); if (hit) choose(hit.w) }
    else if (mode === 'island') scene.walkTo(ray)
    else if (mode === 'bench') scene.tapAt(x, y, size)
  })
  stage.addEventListener('pointercancel', () => (touch = null))
  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }
  const steer = () => {
    let x = 0, y = 0
    for (const k of keys) { x += KEYS[k][0]; y += KEYS[k][1] }
    input.x = x; input.y = y
  }
  addEventListener('keydown', e => {
    if (mode !== 'island' || dlg.open || e.target.closest?.('input, select, textarea')) return
    if (KEYS[e.key]) { keys.add(e.key); steer(); e.preventDefault() }
    else if (e.key === 'e' && scene.near) act(scene.near)
  })
  addEventListener('keyup', e => { if (keys.delete(e.key)) steer() })
  addEventListener('blur', () => { keys.clear(); input.x = input.y = 0 })

  // ---------- size and frame ----------
  function resize() {
    liftTabs()
    if (mode === null || mode === 'journal') return
    const w = stage.clientWidth, h = stage.clientHeight
    if (!w || !h) return
    size.w = w; size.h = h; size.aspect = w / h
    host.size(w, h)
    if (scene) { scene.camera.aspect = size.aspect; scene.camera.updateProjectionMatrix() }
  }
  new ResizeObserver(resize).observe(stage)
  addEventListener('resize', liftTabs)

  function frame(dt) {
    if (!scene || document.hidden) return
    time += dt
    // Very slow phones drop resolution, then shadows.
    if (!host.flat && adv.quality !== 'low' && time > 4) {
      slow = dt > 0.055 ? slow + 1 : Math.max(0, slow - 1)
      if (slow === 45) host.reduce()
    }
    if (size.w !== stage.clientWidth || size.h !== stage.clientHeight) resize()
    scene.camera.aspect = size.aspect
    scene.camera.updateProjectionMatrix()
    if (mode === 'map') {
      scene.tick(dt, time, size)
      hud.querySelectorAll('.pin').forEach(b => {
        const i = G.JOURNEY.indexOf(+b.dataset.pin), p = scene.screenPoint(i, size)
        const show = !p.behind && Math.abs(i - scene.scroll) < 2.6 && p.y > 62 && p.y < size.h - 190 && p.x > 30 && p.x < size.w - 30
        b.hidden = !show
        if (show) b.style.transform = `translate(-50%, 0) translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`
      })
    } else if (mode === 'island') scene.tick(dt, time, size, dlg.open ? { x: 0, y: 0 } : input, events)
    else scene.tick(dt, time, size)
    host.render(scene.scene, scene.camera)
  }

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e })
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {})

  // Test hook, only when the address asks for it.
  if (location.search.includes('test')) window.__hiw = { open, scene: () => scene, app }
  applyLook(); head()
  app.tabs = tabs
  app.welcome = welcome
  return app
}
