// The workshop: build, take apart, fix, design and (on the big wheel) seat riders.
import * as T from 'three'
import * as A from './art.js'
import * as K from './mech.js'
import * as G from './progress.js'
import { MachineView } from './parts3d.js'
import { THEMES } from './islands.js'
import { play } from './audio.js'

const { P, Q, box, rbox, cyl, disc, sph, torus, cone, node, texture } = A
const PARAM_LABEL = {
  t: (v, tr) => v + ' ' + tr('teeth', '齿'),
  e: (v, tr) => tr('offset ', '偏心 ') + Math.round((v * 100) / 14) + ' cm',
  strands: (v, tr) => v + ' ' + tr(v === 1 ? 'strand' : 'strands', '段绳'),
  lead: (v, tr) => tr('lead ', '导程 ') + Math.round(v * 40) + ' mm',
  blocks: (v, tr) => v + ' ' + tr('blocks', '块'),
  r: (v, tr, m) => m.key === 'engine' ? tr('crank ', '曲柄 ') + Math.round(v * 50) + ' cm' : tr(['small roller', 'middle roller', 'large roller'][m.design.choices.indexOf(v)], ['小滚筒', '中滚筒', '大滚筒'][m.design.choices.indexOf(v)]),
}
const UNIT_ZH = { turns: '圈', cm: '厘米', links: '节', steps: '步', mm: '毫米', '°': '度', blocks: '块' }

export class Bench {
  constructor(app, w) {
    this.app = app
    this.w = w
    this.machine = K.machineFor(w)
    this.text = app.content[w]
    this.scene = new T.Scene()
    this.camera = new T.PerspectiveCamera(30, 1, 0.5, 200)
    this.scene.environment = app.host.env
    this.scene.environmentIntensity = 0.42
    this.scene.background = new T.Color(0xf4ead9)
    this.light = A.lamps(this.scene, { dir: [-4, 7, 9], area: 7, power: 1.9, fill: 1.05 })
    this.buildRoom()
    this.view = new MachineView(this.machine)
    this.scene.add(this.view.root)
    this.overlay = new T.Group()
    this.scene.add(this.overlay)
    this.sparks = node(this.scene)
    for (let i = 0; i < 36; i++) A.star(this.sparks, 0, 0, 0, 0.1, [0xff7ea6, 0xffc21c, 0x8b68e6, 0x29c5ac][i % 4], 0.03)
    this.sparks.visible = false
    this.burst = 9
    this.fitted = this.app.adv.build.includes(w) ? this.machine.parts.map(p => p.id) : ['frame']
    this.yaw = 0.16; this.pitch = 0.08; this.zoom = 1
    this.theta = 0
    this.time = 0
    this.setMode(this.app.adv.build.includes(w) ? 'fix' : 'build')
  }
  buildRoom() {
    const th = THEMES[this.w], room = node(this.scene)
    const wall = new T.Color(th.sky[0]).lerp(new T.Color(0xffffff), 0.68).getHex()
    box(room, 0, 0.6, -1.75, 24, 16, 0.3, wall, { tex: texture('peg'), rough: 0.9 })
    rbox(room, 0, -3.25, -0.3, 13, 0.55, 3.4, 0xc98c4f, 0.1, { tex: texture('wood') })
    box(room, 0, -4.6, -0.9, 11.6, 2.2, 1.6, 0x9a6635)
    for (const s of [-1, 1]) { rbox(room, s * 2.6, -4.2, -0.05, 3.6, 0.9, 0.12, 0xb67a42, 0.05); rbox(room, s * 2.6, -4.05, 0.08, 0.9, 0.12, 0.12, 0xffc93c, 0.04, { metal: 0.5, rough: 0.3 }) }
    // shelf with jars, hanging tools and bunting
    rbox(room, 0, 3.45, -1.35, 8.4, 0.14, 0.6, 0xc98c4f, 0.04)
    const cols = [0xf2504b, 0x2f8fe8, 0x46b85a, 0xffc93c, 0x8b68e6, 0x17b0a3]
    for (let i = 0; i < 9; i++) {
      const x = -3.7 + i * 0.92
      if (i % 3 === 1) for (let k = 0; k < 3; k++) rbox(room, x + k * 0.05, 3.62 + k * 0.17, -1.35, 0.55 - k * 0.1, 0.16, 0.36, cols[(i + k) % 6], 0.04)
      else { cyl(room, x, 3.78, -1.35, 0.2, 0.2, 0.52, cols[i % 6], { opacity: 0.75 }); cyl(room, x, 4.07, -1.35, 0.21, 0.21, 0.08, 0xd9e2ea, { metal: 0.6 }) }
    }
    for (let i = 0; i < 16; i++) { const x = -5.6 + i * 0.75, y = 4.95 - Math.sin((i / 15) * P) * 0.35; const f = cone(room, x, y, -1.5, 0.22, 0.45, cols[i % 6], { flat: true }, 3); f.rotation.x = P }
    for (const [x, kind] of [[-4.55, 0], [4.55, 1], [-5.4, 2], [5.4, 3]]) {
      const t = node(room, x, 0.9 - (kind > 1 ? 0.7 : 0), -1.45)
      if (kind === 0) { rbox(t, 0, 0, 0, 0.18, 1.5, 0.1, 0xc9d6df, 0.05, { metal: 0.6 }); torus(t, 0, 0.9, 0, 0.22, 0.09, 0xc9d6df, { metal: 0.6 }, P * 1.55).rotation.z = P * 0.72 }
      if (kind === 1) { rbox(t, 0, 0, 0, 0.17, 1.5, 0.12, 0xb67a42, 0.06); rbox(t, 0, 0.85, 0, 0.8, 0.3, 0.24, 0x596273, 0.07, { metal: 0.5 }) }
      if (kind === 2) { rbox(t, 0, -0.35, 0, 0.26, 0.7, 0.18, 0xf2504b, 0.1); rbox(t, 0, 0.4, 0, 0.1, 0.85, 0.08, 0xc9d6df, 0.02, { metal: 0.6 }) }
      if (kind === 3) { torus(t, 0, 0, 0, 0.45, 0.07, 0x23395d); torus(t, 0.04, 0.04, 0.05, 0.36, 0.07, 0xf2504b) }
    }
    A.bake(room)
  }
  tr(a, b) { return this.app.tr(a, b) }
  pair(line, i = 0) { const f = line.split('|'); return this.tr(f[i], f[i + 1]) }
  partName(id) { return this.pair(this.text.parts[id]) }
  partWhy(id) { return this.pair(this.text.parts[id], 2) }

  setMode(mode) {
    this.mode = mode
    this.selected = null
    this.fault = null
    this.suspect = null
    this.test = null
    this.say = ''
    this.spreadWant = 0
    this.view.spread = 0
    this.removed = this.machine.parts.map(p => p.id)
    this.motor = false
    this.theta = 0
    this.riders = null
    this.tilt = 0
    if (mode === 'design') {
      const done = this.app.adv.design[this.w] || []
      this.level = this.machine.design.targets.findIndex((_, i) => !done.includes(i))
      if (this.level < 0) this.level = 0
      this.choice = null
    }
    if (mode === 'load') this.startLoading(Math.min(this.app.adv.load.length, K.LOADING_LEVELS.length - 1))
    this.tour = null
    this.hill = null
    this.run = null
    this.rebuild()
  }
  currentFit() {
    if (this.mode === 'build') return this.fitted
    if (this.mode === 'apart') return this.removed
    return this.machine.parts.map(p => p.id)
  }
  currentConfig() {
    const d = this.machine.design
    const overrides = this.mode === 'design' && this.choice != null ? { [d.part]: { [d.param]: d.choices[this.choice] } } : {}
    return K.configure(this.machine, { fitted: this.currentFit(), overrides, fault: this.fault })
  }
  rebuild() {
    A.dispose(this.overlay)
    this.ghost = null
    this.view.build(this.currentConfig())
    if (this.selected && this.mode === 'build' && !this.fitted.includes(this.selected)) this.showGhost(this.selected)
    if (this.selected && this.mode === 'apart') this.view.highlight(this.selected)
  }
  showGhost(id) {
    A.dispose(this.overlay)
    const ready = K.canFit(this.machine, this.fitted, id)
    this.ghost = this.view.ghost(id, ready ? 0x12a8ff : 0xff5a4a)
    this.overlay.add(this.ghost)
    const c = new T.Box3().setFromObject(this.ghost).getCenter(new T.Vector3())
    this.slot = c
    this.ring = torus(this.overlay, c.x, c.y, 1.0, 0.45, 0.04, ready ? 0x12a8ff : 0xff5a4a, { glow: 1 })
  }

  // ---------- build ----------
  select(id) {
    this.selected = id
    play('tap')
    const missing = K.missingFor(this.machine, this.fitted, id)
    this.say = missing.length
      ? this.tr('First fit: ', '请先装上：') + missing.map(m => this.partName(m)).join(this.tr(', ', '、'))
      : this.tr('The blue shape shows where it goes. Drag it there, or press “Fit it”.', '蓝色影子就是它的位置。拖过去，或按“装上”。')
    this.showGhost(id)
    this.app.panel()
  }
  fit(id) {
    if (!K.canFit(this.machine, this.fitted, id)) { play('no'); this.select(id); return false }
    this.fitted.push(id)
    this.selected = null
    this.say = this.partName(id) + ' — ' + this.partWhy(id)
    play('fit')
    this.rebuild()
    this.pop = { id, t: 0 }
    if (this.fitted.length === this.machine.parts.length) {
      this.motor = true
      const fresh = !this.app.adv.build.includes(this.w)
      if (fresh) { this.app.adv.build.push(this.w); this.app.save() }
      this.celebrate()
      this.say = this.tr('It works! Watch every part move.', '成功运转！看看每个零件怎么动。') + (fresh ? this.tr(' ★ Build star earned.', ' ★ 获得组装星。') : '')
    }
    this.app.panel()
    return true
  }
  restart() { this.fitted = ['frame']; this.setMode('build'); this.app.panel() }

  // ---------- take apart ----------
  inspect(id) {
    this.selected = id
    play('tap')
    this.view.highlight(id)
    this.say = ''
    this.app.panel()
  }
  remove(id) {
    if (!K.canRemove(this.machine, this.removed, id)) {
      play('no')
      this.say = this.tr('Take off first: ', '请先拆下：') + K.blockers(this.machine, this.removed, id).map(m => this.partName(m)).join(this.tr(', ', '、'))
    } else {
      this.removed = this.removed.filter(p => p !== id)
      this.selected = null
      this.say = this.partName(id) + this.tr(' is off the board.', '已拆下。')
      play('fit')
      this.rebuild()
    }
    this.app.panel()
  }
  putBack() { this.removed = this.machine.parts.map(p => p.id); this.selected = null; this.say = ''; this.rebuild(); this.app.panel() }
  explode(v) { this.spreadWant = v }

  // A guided camera that visits each part in turn and explains it.
  startTour() {
    if (this.tour) { this.tour = null; this.say = ''; this.view.highlight(null); return this.app.panel() }
    const ids = this.removed.filter(id => id !== 'frame')
    if (!ids.length) return
    this.spreadWant = 0
    this.tour = { ids, i: -1, t: 9, focus: new T.Vector3() }
    this.motor = true
  }
  stepTour(dt) {
    const tour = this.tour
    tour.t += dt
    if (tour.t < (this.app.calm() ? 2.5 : 4)) return
    tour.t = 0
    tour.i++
    if (tour.i >= tour.ids.length) { this.tour = null; this.say = this.tr('Tour finished.', '导览结束。'); this.view.highlight(null); return this.app.panel() }
    const id = tour.ids[tour.i]
    this.view.center(id, tour.focus)
    this.view.highlight(id)
    this.selected = null
    this.say = `${tour.i + 1}/${tour.ids.length} · ${this.partName(id)} — ${this.partWhy(id)}`
    this.app.panel()
  }

  // ---------- coaster hill lab ----------
  setHill(h) { this.hill = h; this.run = null; this.say = ''; play('tap'); this.app.panel() }
  rideHill() {
    if (this.hill == null) return
    this.run = { t: 0, done: false }
    this.say = this.tr('Rolling…', '滑行中……')
    this.app.panel()
  }
  stepHill(dt) {
    const run = this.run
    run.t += dt * (this.app.calm() ? 8 : 1)
    const x = K.ride(this.hill, run.t)
    this.drawHill(x)
    if (!run.done && (x >= 1 || run.t > 7)) {
      run.done = true
      const ok = K.crosses(this.hill)
      play(ok ? 'win' : 'no')
      this.say = ok
        ? this.tr(`It made it! The ${this.hill} m hill is lower than the ${K.DROP} m start.`, `冲过去了！${this.hill}米的坡比${K.DROP}米的起点低。`)
        : this.tr(`It rolled back. With no motor it cannot climb higher than its ${K.DROP} m start.`, `它滑回来了。没有马达，就爬不过比${K.DROP}米起点更高的坡。`)
      this.app.panel()
    }
  }
  drawHill(x) {
    const cart = document.getElementById('cart')
    if (!cart) return
    const h = K.track(this.hill ?? 7, x), e = K.coaster(this.hill, h)
    cart.setAttribute('cx', 10 + x * 300)
    cart.setAttribute('cy', 130 - h * 9)
    document.getElementById('eStored').style.width = e.stored * 100 + '%'
    document.getElementById('eMoving').style.width = e.moving * 100 + '%'
    document.getElementById('speed').textContent = e.speed + ' m/s'
  }
  hillHTML() {
    const tr = (a, b) => this.tr(a, b), h = this.hill ?? 7
    const path = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${10 + i * 5} ${(130 - K.track(h, i / 60) * 9 + 7).toFixed(1)}`).join('')
    const bar = (id, label, colour, share) => `<div class="ebar"><span>${label}</span><div class="bar2"><i id="${id}" style="width:${share * 100}%;background:${colour}"></i></div></div>`
    return `<div class="info"><b>${tr('Coaster hill lab', '过山车坡道实验')}</b><p>${tr(`The cart is let go from ${K.DROP} m with no motor. Choose the next hill and predict: will it get over?`, `小车从${K.DROP}米处松开，没有马达。选下一座坡的高度，猜一猜能不能过去。`)}</p></div>
      <div class="choices">${K.HILLS.map(v => `<button data-hill="${v}" class="${this.hill === v ? 'on' : ''}">${v} m</button>`).join('')}</div>
      <svg class="hill" viewBox="0 0 320 150" role="img" aria-label="${tr('Track profile', '轨道剖面')}"><path d="${path} L310 150 L10 150Z" fill="#bfe8c8"/><path d="${path}" fill="none" stroke="#f2704b" stroke-width="5" stroke-linecap="round"/><line x1="10" x2="310" y1="${130 - K.DROP * 9}" y2="${130 - K.DROP * 9}" stroke="#243f73" stroke-dasharray="5 5" opacity=".5"/><circle id="cart" cx="10" cy="${130 - K.DROP * 9}" r="8" fill="#243f73" stroke="#ffc93c" stroke-width="3"/></svg>
      ${bar('eStored', tr('Stored (height) energy', '势能（高度）'), '#8b68e6', 1)}${bar('eMoving', tr('Moving energy', '动能'), '#ff8a2a', 0)}
      <p class="prog">${tr('Speed', '速度')}: <b id="speed">0 m/s</b> · ${tr('ideal model, no friction', '理想模型，忽略摩擦')}</p>`
  }

  // ---------- fix ----------
  startFault(i) {
    this.fault = this.machine.faults[i]
    this.suspect = null
    this.motor = true
    this.say = ''
    // Shuffle the three remedies once per fault so the answer is not always first.
    const r = A.rng(this.w * 7 + i + (this.app.adv.fix[this.w]?.length || 0) + 2)
    this.fixOrder = [0, 1, 2].map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(a => a[1])
    this.theta = 0
    this.rebuild()
    this.app.panel()
  }
  accuse(id) {
    if (!this.fault) return
    if (id === this.fault.suspect) {
      this.suspect = id
      this.say = this.tr('Found it! Now choose the repair.', '找到了！现在选择修理办法。')
      play('cog')
      this.view.highlight(id, 0x8a1c00)
    } else {
      play('no')
      this.say = this.tr('That part is doing its job: ', '这个零件工作正常：') + this.partWhy(id)
    }
    this.app.panel()
  }
  repair(k) {
    const f = this.text.faults[this.fault.id].split('|')
    if (k !== 0) { play('no'); this.say = this.tr('That would not help. Watch the machine again.', '这样修不好。再观察一下机器。'); return this.app.panel() }
    const fresh = G.add(this.app.adv.fix, this.w, this.fault.id)
    this.app.save()
    this.fault = null
    this.suspect = null
    this.theta = 0
    this.rebuild()
    this.celebrate()
    const all = this.app.adv.fix[this.w].length >= this.machine.faults.length
    this.say = this.tr('Fixed! ', '修好了！') + this.tr(f[8], f[9]) + (fresh && all ? this.tr(' ★ Repair star earned.', ' ★ 获得维修星。') : '')
    this.app.panel()
  }

  // ---------- design ----------
  setLevel(i) { this.level = i; this.choice = null; this.test = null; this.motor = false; this.theta = 0; this.say = ''; this.rebuild(); this.app.panel() }
  choose(i) { this.choice = i; this.test = null; this.motor = false; this.theta = 0; this.say = ''; play('tap'); this.rebuild(); this.app.panel() }
  label(v) { return PARAM_LABEL[this.machine.design.param](v, (a, b) => this.tr(a, b), this.machine) }
  unit() { const u = this.machine.design.unit; return this.tr(u, UNIT_ZH[u] || u) }
  goalValue() { return K.designTarget(this.machine, this.level).reading }
  goalText() { return this.pair(this.text.design).replace('{goal}', this.goalValue()) }
  motorTurns() {
    const m = this.machine.design.metric
    return { turns: this.machine.design.n || 2, steps: 4, links: 2, degrees: 2, lift: this.machine.key === 'cam' ? 2 : 2, roll: 1, travel: 3, stroke: 2, balance: 2, worst: 1 }[m]
  }
  runTest() {
    if (this.choice == null) return
    this.test = { t: 0, dur: this.app.calm() ? 0.4 : Math.min(5, 1.2 + this.motorTurns() * 0.6), done: false }
    this.theta = 0
    this.say = this.tr('Testing…', '测试中……')
    this.app.panel()
  }
  finishTest() {
    const res = K.designCheck(this.machine, this.level, this.choice)
    this.test.done = true
    const k = this.machine.design.metric
    let reading = res.reading + ' ' + this.unit()
    if (k === 'balance') reading = res.reading === 0 ? this.tr('balanced', '平衡') : res.reading < 0 ? this.tr('tips toward the beam', '向钢梁一侧倾') : this.tr('tips toward the back', '向后侧倾')
    if (k === 'worst') reading = this.tr('biggest difference ', '最大重量差 ') + res.reading
    if (res.ok) {
      const fresh = G.add(this.app.adv.design, this.w, this.level)
      this.app.save()
      this.celebrate()
      const why = this.text.design.split('|')
      this.say = this.tr('Yes! ', '对了！') + reading + '. ' + this.tr(why[2], why[3]) + (fresh && G.steps(this.app.adv, this.w).design ? this.tr(' ★ Design star earned.', ' ★ 获得设计星。') : '')
    } else {
      play('no')
      const why = this.text.design.split('|')
      this.say = this.tr('It reads ', '结果是') + reading + this.tr('. Hint: ', '。提示：') + this.tr(why[2], why[3])
    }
    this.app.panel()
  }

  // ---------- seat the riders ----------
  startLoading(level) {
    this.loadLevel = level
    this.riders = [0, 0, 0, 0, 0, 0]
    this.motor = false
    this.tilt = 0
    this.theta = 0
    this.say = ''
  }
  queue() {
    const left = [...K.LOADING_LEVELS[this.loadLevel].riders]
    for (const w of this.riders) if (w) left.splice(left.indexOf(w), 1)
    return left
  }
  seat(i) {
    this.motor = false
    if (this.riders[i]) this.riders[i] = 0
    else { const next = this.queue()[0]; if (!next) return; this.riders[i] = next }
    play('fit')
    this.say = ''
    this.app.panel()
  }
  startRide() {
    if (this.queue().length) return
    if (K.wheelImbalance(this.riders) < 0.001) {
      this.motor = true
      const fresh = G.add({ x: this.app.adv.load }, 'x', this.loadLevel)
      this.app.save()
      this.celebrate()
      this.say = this.tr('Smooth ride! The turning effects cancel out.', '运转平稳！两边力矩抵消了。') + (fresh && G.steps(this.app.adv, this.w).design ? this.tr(' ★ Design star earned.', ' ★ 获得设计星。') : '')
    } else {
      play('no')
      this.say = this.tr('The wheel swings: the heavy side sinks. Spread the riders out.', '摩天轮晃动：重的一边往下沉。把乘客分散开。')
    }
    this.app.panel()
  }

  celebrate() { this.burst = 0; play('win') }

  // ---------- pointer ----------
  ray(x, y, size) {
    const r = new T.Raycaster()
    r.setFromCamera(new T.Vector2((x / size.w) * 2 - 1, -(y / size.h) * 2 + 1), this.camera)
    return r
  }
  screenOf(v, size) {
    const p = v.clone().project(this.camera)
    return { x: (p.x * 0.5 + 0.5) * size.w, y: (-p.y * 0.5 + 0.5) * size.h }
  }
  // Drag a ghost under the pointer; returns true once it is close enough to snap.
  dragTo(x, y, size) {
    if (!this.ghost) return false
    const plane = new T.Plane(new T.Vector3(0, 0, 1), -this.slot.z), hit = new T.Vector3()
    if (!this.ray(x, y, size).ray.intersectPlane(plane, hit)) return false
    const near = Math.hypot(hit.x - this.slot.x, hit.y - this.slot.y) < 0.85
    if (near) this.ghost.position.set(0, 0, 0)
    else this.ghost.position.set(hit.x - this.slot.x, hit.y - this.slot.y, 0.3)
    return near
  }
  tapAt(x, y, size) {
    if (this.mode === 'build') {
      if (!this.selected) return
      const s = this.screenOf(this.slot, size)
      if (Math.hypot(s.x - x, s.y - y) < 70) this.fit(this.selected)
      return
    }
    const hits = this.ray(x, y, size).intersectObjects(this.view.root.children, true)
    for (const h of hits) {
      let o = h.object
      while (o && !o.userData.part) o = o.parent
      const id = o?.userData.part
      if (!id || id === 'frame') continue
      if (this.mode === 'apart') return this.inspect(id)
      if (this.mode === 'fix' && this.fault && !this.suspect) return this.accuse(id)
      return
    }
  }
  look(dx, dy) {
    this.yaw = Math.max(-0.7, Math.min(0.7, this.yaw - dx * 0.007))
    this.pitch = Math.max(-0.12, Math.min(0.5, this.pitch + dy * 0.005))
  }

  tick(dt, time, size) {
    this.time = time
    const half = 3.7 / this.zoom, tall = 2.85 / this.zoom
    const tan = Math.tan((this.camera.fov * P) / 360)
    const dist = Math.max(half / (tan * size.aspect), tall / tan)
    // Swing to the side while the parts are pulled apart, so the gaps between them show.
    const yaw = this.yaw + this.view.spread * 1.2, far = dist * (1 + this.view.spread * 0.25)
    this.camera.position.set(far * Math.sin(yaw) * Math.cos(this.pitch), 0.15 + far * Math.sin(this.pitch), far * Math.cos(yaw) * Math.cos(this.pitch))
    // During the guided tour the camera glides in toward the part being explained.
    this.look_ ??= new T.Vector3(0, 0.1, 0)
    const aim = this.tour && this.tour.i >= 0 ? this.tour.focus : null
    this.near_ = (this.near_ ?? 0) + ((aim ? 1 : 0) - (this.near_ ?? 0)) * Math.min(1, dt * 3)
    this.look_.lerp(aim || new T.Vector3(0, 0.1, 0), Math.min(1, dt * 3))
    this.camera.position.lerp(new T.Vector3(this.look_.x + 0.9, this.look_.y + 0.6, this.look_.z + far * 0.72), this.near_)
    this.camera.lookAt(this.look_)
    if (this.tour) this.stepTour(dt)
    if (this.run && this.mode === 'hills') this.stepHill(dt)

    if (this.test && !this.test.done) {
      this.test.t = Math.min(1, this.test.t + dt / this.test.dur)
      this.theta = this.test.t * this.motorTurns() * Q
      const goal = K.designCheck(this.machine, this.level, this.choice).reading
      const k = this.machine.design.metric
      this.app.meter(k === 'balance' || k === 'worst' ? '' : Math.round(goal * this.test.t * 10) / 10 + ' ' + this.unit())
      if (this.test.t >= 1) this.finishTest()
    } else if (this.motor || (this.test?.done && !this.app.calm())) this.theta += dt * (this.machine.key === 'ferris' || this.machine.key === 'worm' ? 2.6 : 1.8)

    let riders = null
    if (this.mode === 'load') {
      riders = this.riders
      let x = 0, y = 0
      riders.forEach((w, i) => { const a = (i * Q) / 6 + this.theta * -0.25 + this.tilt; x += w * Math.cos(a); y += w * Math.sin(a) })
      // An unbalanced wheel swings until its heavy side hangs at the bottom.
      if (!this.motor && Math.hypot(x, y) > 0.01) { let d = ((-P / 2 - Math.atan2(y, x) + P * 3) % Q) - P; this.tilt += d * Math.min(1, dt * 1.4) }
    }
    if (this.pop) {
      this.pop.t += dt * 3.5
      const e = this.view.parts[this.pop.id]
      if (e) e.group.position.z = e.home.z + Math.max(0, 1 - this.pop.t) * 1.1
      if (this.pop.t >= 1) this.pop = null
    }
    if (Math.abs(this.view.spread - this.spreadWant) > 0.001) this.view.explode(this.view.spread + (this.spreadWant - this.view.spread) * Math.min(1, dt * 8))
    let drift = 0
    if (this.machine.key === 'traction' && !this.view.cfg.have.has('brake')) drift = Math.sin(time * 1.2) * 0.35 + 0.3
    if (this.machine.key === 'chain' && !this.view.cfg.have.has('dog')) drift = 0.5 + 0.5 * Math.sin(time * 1.5)
    const sensing = this.motor && Math.sin(this.theta * 3) > 0.3
    this.view.update({ theta: this.theta, time, drift, sensing, riders, tilt: this.tilt })
    // A crane without enough counterweight leans toward its load.
    const lean = this.machine.key === 'crane' && this.view.cfg.have.has('counter') && this.view.cfg.have.has('hook') ? K.balance(this.view.cfg) * 0.014 : 0
    this.view.root.rotation.z += (lean - this.view.root.rotation.z) * Math.min(1, dt * 5)
    if (this.ring) {
      this.ring.scale.setScalar(1 + 0.12 * Math.sin(time * 5))
      if (this.ghost) this.ghost.userData.material.opacity = 0.34 + 0.16 * Math.sin(time * 4)
    }
    this.burst += dt
    this.sparks.visible = this.burst < 2.2 && !this.app.calm()
    if (this.sparks.visible) this.sparks.children.forEach((m, i) => {
      const a = i * 2.4, v = 2.2 + (i % 5) * 0.5, t = this.burst
      m.position.set(Math.cos(a) * v * t, Math.sin(a) * v * t * 0.6 + 2.4 * t - 2.6 * t * t, 1.4)
      m.rotation.set(t * 3 + i, t * 2, a)
    })
  }

  // ---------- panel ----------
  html(thumbs) {
    const tr = (a, b) => this.tr(a, b)
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const modes = [['build', tr('Build', '组装')], ['apart', tr('Take apart', '拆解')], ['fix', tr('Fix it', '排故障')], ['design', tr('Design', '设计')]]
    if (this.w === 12) modes.push(['load', tr('Seat riders', '排座位')])
    if (this.w === 3) modes.push(['hills', tr('Hill lab', '坡道实验')])
    let h = `<div class="bhead"><div><small>${esc(this.pair(this.text.name))}</small><h2>${esc(this.pair(this.text.machine))}</h2></div><button class="meterbox" data-act="zoom" aria-label="${tr('Zoom', '缩放')}">${this.zoom > 1 ? '−' : '+'}</button></div>`
    h += `<div class="seg" role="tablist">${modes.map(([id, name]) => `<button role="tab" data-mode="${id}" aria-selected="${this.mode === id}" class="${this.mode === id ? 'on' : ''}">${name}</button>`).join('')}</div>`
    const say = this.say ? `<p class="say" role="status">${esc(this.say)}</p>` : '<p class="say" role="status" hidden></p>'
    const chip = (id, attrs, cls = '') => `<button class="part ${cls}" data-part="${id}" ${attrs}><img alt="" src="${thumbs(this.w, id)}"><span>${esc(this.partName(id))}</span></button>`
    if (this.mode === 'build') {
      const left = this.machine.parts.map(p => p.id).filter(id => !this.fitted.includes(id))
      const total = this.machine.parts.length - 1
      h += `<p class="prog">${tr('Parts fitted', '已装零件')} <b>${this.fitted.length - 1} / ${total}</b></p>${say}`
      if (left.length) {
        // A fixed shuffle so the order on the tray is not the answer.
        const shuffled = left.map(id => [A.rng(id.length * 31 + id.charCodeAt(0) + this.w)(), id]).sort((a, b) => a[0] - b[0]).map(a => a[1])
        h += `<div class="tray">${shuffled.map(id => chip(id, 'data-drag="1"', this.selected === id ? 'on' : '')).join('')}</div>`
        if (this.selected) h += `<button class="go" data-act="fit">${tr('Fit it', '装上')} ▶</button>`
      } else h += `<div class="row"><button class="go" data-act="power">${this.motor ? tr('Stop motor', '停下马达') : tr('Start motor', '开动马达')}</button><button data-act="restart">↻ ${tr('Build again', '重新组装')}</button></div>`
    }
    if (this.mode === 'apart') {
      h += `<label class="slide">${tr('Pull apart', '展开')}<input type="range" data-act="explode" min="0" max="100" value="${Math.round((this.spreadWant / 0.55) * 100)}"></label>`
      h += `<p class="prog">${tr('Tap a part to see what it does, then take it off.', '点零件查看作用，再把它拆下来。')}</p>${say}`
      if (this.selected) h += `<div class="info"><b>${esc(this.partName(this.selected))}</b><p>${esc(this.partWhy(this.selected))}</p><button class="go" data-act="remove">${tr('Take it off', '拆下')}</button></div>`
      h += `<div class="tray">${this.removed.filter(id => id !== 'frame').map(id => chip(id, '', this.selected === id ? 'on' : '')).join('')}</div>`
      h += `<div class="row"><button data-act="tour" class="${this.tour ? 'on' : ''}">${this.tour ? tr('Stop tour', '停止导览') : tr('🎥 Guided tour', '🎥 镜头导览')}</button><button data-act="power">${this.motor ? tr('Stop motor', '停下马达') : tr('Start motor', '开动马达')}</button><button data-act="putback">${tr('Put all back', '全部装回')}</button></div>`
    }
    if (this.mode === 'fix') {
      const done = this.app.adv.fix[this.w] || []
      h += `<div class="row">${this.machine.faults.map((f, i) => `<button data-fault="${i}" class="${this.fault?.id === f.id ? 'on' : ''}">${done.includes(f.id) ? '★ ' : ''}${tr('Case ', '案例 ')}${i + 1}</button>`).join('')}</div>`
      if (!this.fault) h += `<p class="prog">${tr('Pick a case. Watch what goes wrong, find the faulty part, then repair it.', '选一个案例。观察哪里不对，找出问题零件，再修好它。')}</p>${say}`
      else {
        const f = this.text.faults[this.fault.id].split('|')
        h += `<div class="info warn"><b>${tr('Symptom', '故障现象')}</b><p>${esc(tr(f[0], f[1]))}</p></div>${say}`
        if (!this.suspect) h += `<p class="prog">${tr('Which part is the problem? Tap it on the machine or here.', '问题出在哪个零件？点机器或点下面。')}</p><div class="tray">${this.machine.parts.filter(p => p.id !== 'frame').map(p => chip(p.id, '')).join('')}</div>`
        else h += `<div class="fixes">${this.fixOrder.map(k => `<button data-fix="${k}">${esc(tr(f[2 + k * 2], f[3 + k * 2]))}</button>`).join('')}</div>`
      }
    }
    if (this.mode === 'design') {
      const d = this.machine.design, done = this.app.adv.design[this.w] || []
      if (d.targets.length > 1) h += `<div class="row">${d.targets.map((_, i) => `<button data-level="${i}" class="${this.level === i ? 'on' : ''}">${done.includes(i) ? '★ ' : ''}${tr('Level ', '第')}${i + 1}${tr('', '关')}</button>`).join('')}</div>`
      h += `<div class="info"><b>${tr('Engineering challenge', '工程挑战')}${done.includes(this.level) ? ' ★' : ''}</b><p>${esc(this.goalText())}</p></div><div class="choices">${d.choices.map((v, i) => `<button data-choice="${i}" class="${this.choice === i ? 'on' : ''}">${esc(this.label(v))}</button>`).join('')}</div>`
      h += `<p class="meter" id="meter" aria-live="off"></p>${say}<button class="go" data-act="test" ${this.choice == null ? 'disabled' : ''}>${this.test?.done ? tr('Replay the test', '重播测试') : tr('Test it', '测试')} ▶</button>`
    }
    if (this.mode === 'hills') h += this.hillHTML() + `${say}<button class="go" data-act="roll" ${this.hill == null ? 'disabled' : ''}>${tr('Let it go', '松开小车')} ▶</button>`
    if (this.mode === 'load') {
      const q = this.queue(), n = K.wheelImbalance(this.riders)
      h += `<div class="row">${K.LOADING_LEVELS.map((_, i) => `<button data-load="${i}" class="${this.loadLevel === i ? 'on' : ''}">${this.app.adv.load.includes(i) ? '★' : i + 1}</button>`).join('')}</div>`
      h += `<div class="info"><b>${tr('Seat every rider so the wheel balances', '让所有乘客入座并保持平衡')}</b><p>${tr('Waiting', '排队')}: ${q.length ? q.map(w => (w === 2 ? '🐻' : '🐰')).join(' ') : '—'} <small>(🐻 = 2 × 🐰)</small></p></div>`
      const spots = this.riders.map((w, i) => {
        const a = (i * Q) / 6 - P / 2
        return `<button data-seat="${i}" style="left:${50 + 39 * Math.cos(a)}%;top:${50 + 39 * Math.sin(a)}%" aria-label="${tr('Cabin ', '座舱 ')}${i + 1}">${w === 2 ? '🐻' : w === 1 ? '🐰' : i + 1}</button>`
      }).join('')
      h += `<div class="seats">${spots}<span>${n < 0.001 ? tr('balanced', '平衡') : tr('off by ', '偏差 ') + Math.round(n * 10) / 10}</span></div>${say}<button class="go" data-act="ride" ${q.length ? 'disabled' : ''}>${tr('Start the ride', '开始运转')} ▶</button>`
    }
    return h
  }
  dispose() {
    A.dispose(this.view.root)
    A.dispose(this.overlay)
    A.dispose(this.scene)
  }
}
