// The sea map and the walkable island.
import * as T from 'three'
import * as A from './art.js'
import { buildIsland, THEMES } from './islands.js'
import { makeHero } from './hero.js'
import { MachineView } from './parts3d.js'
import * as K from './mech.js'
import * as G from './progress.js'

const { P, Q, box, rbox, cyl, disc, sph, egg, cone, torus, node, star, gear } = A
const lerp = (a, b, u) => a + (b - a) * u

function environment(scene, host) {
  scene.environment = host.env
  scene.environmentIntensity = 0.34
}
function boat() {
  const g = new T.Group()
  g.userData.dynamic = true
  rbox(g, 0, 0.14, 0, 0.95, 0.32, 1.7, 0xf2704b, 0.15)
  rbox(g, 0, 0.32, 0, 1.03, 0.09, 1.78, 0xfff2d8, 0.04)
  rbox(g, 0, 0.0, 0, 0.75, 0.2, 1.4, 0x23395d, 0.09)
  cone(g, 0, 0.16, 0.96, 0.47, 0.5, 0xf2704b, null, 4).rotation.set(P / 2, P / 4, 0)
  cyl(g, 0, 1.15, -0.35, 0.035, 0.045, 1.7, 0x8a5a2c)
  const sail = A.add(g, new T.ConeGeometry(0.62, 1.35, 3, 1), 0xffffff, 0, 1.28, -0.34)
  sail.scale.set(0.95, 1, 0.14)
  rbox(g, 0.19, 2.0, -0.35, 0.34, 0.18, 0.03, 0xffc93c, 0.01)
  return g
}

// ---------------- map ----------------
export const islandSpot = i => [5.0 * Math.sin(i * 1.18), 0, -i * 6.4]

export class MapScene {
  constructor(host, adv) {
    this.host = host
    this.scene = new T.Scene()
    this.camera = new T.PerspectiveCamera(42, 1, 0.5, 400)
    environment(this.scene, host)
    A.sky(this.scene, 0x4aa8ee, 0xcdeeff, [-0.5, 0.35, -0.8])
    this.light = A.lamps(this.scene, { dir: [-8, 14, 9], area: 16 })
    const spots = G.JOURNEY.map((w, i) => islandSpot(i))
    // The sea shader takes 16 islands, enough for all of them.
    this.sea = A.sea(this.scene, spots.map(p => [p[0], p[2], 2.95]), { horizon: 0xcdeeff })
    this.islands = G.JOURNEY.map((w, i) => {
      const isle = buildIsland(w, { R: 3.0, detail: false, landmarkAt: [0, 0, -0.35], landmarkScale: 0.43 })
      isle.root.position.set(...islandSpot(i))
      this.scene.add(isle.root)
      return { w, i, isle, badge: node(isle.root, 0, 3.0, 0), lock: node(isle.root) }
    })
    // stepping buoys between islands
    for (let i = 0; i < 12; i++) {
      const a = new T.Vector3(...islandSpot(i)), b = new T.Vector3(...islandSpot(i + 1))
      for (let k = 2; k <= 5; k++) {
        const p = a.clone().lerp(b, k / 7)
        const dot = disc(this.scene, p.x, -0.46, p.z, 0.16, 0.1, k % 2 ? 0xffc93c : 0xffffff, { glow: 0.3 })
        dot.rotation.x = -P / 2
        dot.userData.route = i
      }
    }
    this.boat = boat()
    this.hero = makeHero(G.OUTFITS[adv.outfit])
    this.hero.root.scale.setScalar(0.8)
    this.hero.root.position.set(0, 0.36, 0.2)
    this.boat.add(this.hero.root)
    this.scene.add(this.boat)
    this.birds = Array.from({ length: 6 }, (_, i) => {
      const g = node(this.scene)
      for (const s of [-1, 1]) { const wing = node(g); box(wing, s * 0.22, 0, 0, 0.44, 0.03, 0.14, 0xffffff) }
      return { g, i }
    })
    for (let i = 0; i < 16; i++) {
      const r = A.rng(i + 40)
      // Low and off to the sides, so a cloud never drifts in front of the lens.
      A.cloud(this.scene, (i % 2 ? 1 : -1) * (17 + r() * 22), 1.5 + r() * 3, -r() * 100 - 6, 1.2 + r() * 1.6)
    }
    this.at = G.JOURNEY.indexOf(adv.at)
    this.scroll = this.at
    this.goal = this.at
    this.moor(this.at)
    this.voyage = null
    this.refresh(adv)
  }
  berth(i) { const [x, , z] = islandSpot(i); return new T.Vector3(x + (x > 0 ? -2.2 : 2.2), -0.48, z + 3.1) }
  moor(i) { this.boat.position.copy(this.berth(i)); this.boat.rotation.y = 0.5 }
  refresh(adv, badges = []) {
    this.hero.setOutfit(G.OUTFITS[adv.outfit])
    for (const e of this.islands) {
      e.open = G.unlocked(adv, e.w, badges)
      A.dispose(e.badge); A.dispose(e.lock)
      const n = G.stars(adv, e.w)
      if (e.open) for (let k = 0; k < 4; k++) star(e.badge, (k - 1.5) * 0.55, k % 3 ? 0.14 : 0, 0, 0.24, k < n ? 0xffc21c : 0x9fb4c8, 0.09, k < n ? { glow: 0.5 } : null)
      else {
        for (let k = 0; k < 7; k++) { const a = (k * Q) / 7; const c = A.cloud(e.lock, 2.3 * Math.cos(a), 0.5, 2.3 * Math.sin(a), 0.62, 0xf2f6fb); c.userData.dynamic = true }
        const pad = node(e.lock, 0, 2.9, 0)
        rbox(pad, 0, 0, 0, 0.8, 0.66, 0.34, 0xffc93c, 0.14, { metal: 0.5, rough: 0.3 })
        torus(pad, 0, 0.34, 0, 0.25, 0.09, 0xc9d6df, { metal: 0.6, rough: 0.3 }, P)
        disc(pad, 0, 0.02, 0.19, 0.1, 0.03, 0x23395d)
      }
    }
  }
  sail(i, done) {
    if (this.voyage) return
    if (i === this.at) { done?.(); return }
    const a = this.boat.position.clone(), b = this.berth(i)
    const mid = a.clone().lerp(b, 0.5)
    mid.x += a.x < b.x ? 2.5 : -2.5
    this.voyage = { curve: new T.QuadraticBezierCurve3(a, mid, b), u: 0, dur: this.host.calm() ? 0.5 : Math.min(3.4, 1.4 + Math.abs(i - this.at) * 0.35), i, done }
    this.goal = i
  }
  tick(dt, time, size) {
    const v = this.voyage
    if (v) {
      v.u = Math.min(1, v.u + dt / v.dur)
      const u = v.u * v.u * (3 - 2 * v.u)
      const p = v.curve.getPoint(u), d = v.curve.getTangent(u)
      this.boat.position.copy(p)
      this.boat.rotation.y = Math.atan2(d.x, d.z)
      this.goal = lerp(this.at, v.i, u)
      if (v.u === 1) { this.at = v.i; this.voyage = null; v.done?.() }
    }
    this.boat.position.y = -0.48 + Math.sin(time * 2.1) * 0.05
    this.boat.rotation.z = Math.sin(time * 1.6) * 0.04
    this.scroll = lerp(this.scroll, this.goal, 1 - Math.exp(-dt * 5))
    const f = Math.max(0, Math.min(12, this.scroll)), i = Math.floor(f), u = f - i
    const a = islandSpot(i), b = islandSpot(Math.min(12, i + 1))
    const cx = lerp(a[0], b[0], u) * 0.7, cz = lerp(a[2], b[2], u)
    const narrow = Math.max(1, Math.min(1.45, 0.82 / size.aspect))
    this.camera.position.set(cx + 0.4, 12.2 * narrow, cz + 14.5 * narrow)
    this.camera.lookAt(cx, 0.6, cz - 1.4)
    this.light.key.position.set(cx - 8, 14, cz + 9)
    this.light.key.target.position.set(cx, 0, cz)
    this.sea.tick(time)
    for (const e of this.islands) {
      const near = Math.abs(e.i - f) < 3.2
      e.isle.root.visible = Math.abs(e.i - f) < 5
      if (near) e.isle.tick(time)
      e.badge.rotation.y = Math.sin(time * 1.4 + e.i) * 0.25
      e.badge.position.y = 3.05 + Math.sin(time * 2 + e.i) * 0.08
    }
    this.birds.forEach(({ g, i: k }) => {
      const t = time * 0.35 + k * 1.1
      g.position.set(cx + Math.cos(t) * (6 + k * 0.6), 6 + Math.sin(t * 2) * 0.4 + k * 0.15, cz - 4 + Math.sin(t) * 4)
      g.rotation.y = -t
      g.children.forEach((w, j) => (w.rotation.z = (j ? -1 : 1) * Math.sin(time * 8 + k) * 0.5))
    })
    this.hero.update(dt, time, 0, !this.voyage && time % 7 < 1.6)
  }
  screenPoint(i, size) {
    const p = new T.Vector3(...islandSpot(i))
    p.z += 2.4; p.y = 0.2
    p.project(this.camera)
    return { x: (p.x * 0.5 + 0.5) * size.w, y: (-p.y * 0.5 + 0.5) * size.h, behind: p.z > 1 }
  }
  pick(ray) {
    let best = null, dist = 1e9
    for (const e of this.islands) {
      if (!e.isle.root.visible) continue
      const d = ray.ray.distanceSqToPoint(new T.Vector3(...islandSpot(e.i)).setY(1))
      if (d < 10 && d < dist) { dist = d; best = e }
    }
    return best
  }
  drag(dy) { if (!this.voyage) this.goal = Math.max(0, Math.min(12, this.goal + dy * 0.012)) }
  dispose() { A.dispose(this.scene) }
}

// ---------------- walking on one island ----------------
const R = 13
const SIGN_AT = [[2.6, 2.4], [-8.2, -2.6], [8.3, -3.8], [-2.6, 5.6], [6.4, 4.8]]
const COG_AT = [[-8.6, -5.0], [7.8, -6.4], [-3.8, 7.4]]
const SPOTS = {
  machine: { at: [-4.7, -0.9], r: 2.2, reach: 3.3 },
  hut: { at: [4.9, -0.7], r: 1.75, reach: 2.9 },
  gate: { at: [-5.6, 4.2], r: 0.5, reach: 2.1 },
  dock: { at: [0, 9.6], r: 0, reach: 1.9 },
}

export class ExploreScene {
  constructor(host, w, adv) {
    this.host = host
    this.w = w
    this.scene = new T.Scene()
    this.camera = new T.PerspectiveCamera(46, 1, 0.3, 400)
    environment(this.scene, host)
    const theme = THEMES[w]
    A.sky(this.scene, theme.sky[0], theme.sky[1], [-0.45, 0.4, -0.8])
    this.light = A.lamps(this.scene, { dir: [-7, 13, 8], area: 15, sun: w === 10 ? 0xdcd8ff : w === 12 ? 0xffd9b0 : 0xfff0d2 })
    this.sea = A.sea(this.scene, [[0, 0, R * 1.0]], { deep: theme.sea[0], shallow: theme.sea[1], horizon: theme.sky[1] })
    const clear = [...SIGN_AT.map(p => [...p, 1.0]), ...COG_AT.map(p => [...p, 1.2]), ...Object.values(SPOTS).map(s => [...s.at, s.reach]), [0, 0, 2.6], [0, 7.5, 2.4]]
    this.isle = buildIsland(w, { R, detail: true, clear, landmarkAt: [0.2, 0, -7.0], landmarkScale: 1.15 })
    this.scene.add(this.isle.root)
    this.solids = [[0.2, -7.0, 3.9], [...SPOTS.machine.at, SPOTS.machine.r], [...SPOTS.hut.at, SPOTS.hut.r], ...SIGN_AT.map(p => [...p, 0.32]), [-6.6, 4.2, 0.35], [-4.6, 4.2, 0.35], ...this.isle.solid]
    for (let i = 0; i < 9; i++) { const r = A.rng(i + w * 13); A.cloud(this.scene, (r() - 0.5) * 90, 13 + r() * 9, -35 - r() * 45, 2 + r() * 2.5) }

    const still = node(this.scene)
    // paths of stepping stones from the middle to each place
    for (const s of Object.values(SPOTS)) {
      const [x, z] = s.at, len = Math.hypot(x, z - 3), n = Math.floor(len / 0.75)
      for (let i = 1; i < n; i++) {
        const u = i / n
        if (len * (1 - u) < s.r + 0.3) continue
        const d = cyl(still, x * u + (i % 2 ? 0.1 : -0.1), 0.012, 3 + (z - 3) * u, 0.24, 0.26, 0.03, 0xf3e2bd, null, 8)
        d.castShadow = false
      }
    }
    this.buildMachine(still)
    this.buildHut(still)
    this.buildGate(still)
    this.buildDock(still)
    A.bake(still)

    this.signs = SIGN_AT.map(([x, z], i) => {
      const g = node(this.scene, x, 0, z)
      cyl(g, 0, 0.42, 0, 0.07, 0.09, 0.85, 0x8a5a2c)
      rbox(g, 0, 1.02, 0, 0.95, 0.62, 0.12, 0xd99a58, 0.06, { tex: A.texture('wood') })
      const q = A.label(String(i + 1), { w: 128, h: 96, size: 70 })
      A.add(g, new T.PlaneGeometry(0.62, 0.46), q, 0, 1.02, 0.07)
      g.rotation.y = -x * 0.04
      const mark = sph(g, 0, 1.6, 0, 0.13, 0x37c5ff, { glow: 0.9 })
      return { g, mark, x, z, i }
    })
    this.cogs = COG_AT.map(([x, z], i) => {
      const g = node(this.scene, x, 0.75, z)
      const spin = node(g)
      this.cog(spin, 0.34)
      const halo = torus(g, 0, -0.68, 0, 0.5, 0.035, 0xffe066, { glow: 1.2 })
      halo.rotation.x = P / 2
      return { g, spin, x, z, i, gone: 0 }
    })
    this.butterflies = Array.from({ length: A.quality.low ? 3 : 8 }, (_, i) => {
      const g = node(this.scene), col = [0xff8a2a, 0xff6f9f, 0x58b8ff, 0xffd23f][i % 4]
      for (const s of [-1, 1]) { const wing = node(g); egg(wing, s * 0.1, 0, 0, 0.1, 0.012, 0.075, col, { glow: 0.3 }) }
      return { g, i }
    })
    this.fish = node(this.scene)
    egg(this.fish, 0, 0, 0, 0.42, 0.17, 0.13, 0xff9a3c)
    cone(this.fish, -0.48, 0, 0, 0.16, 0.26, 0xff7a2a).rotation.z = -P / 2
    sph(this.fish, 0.28, 0.05, 0.11, 0.04, 0x17233f)

    this.hero = makeHero(G.OUTFITS[adv.outfit])
    this.hero.root.scale.setScalar(1.05)
    this.hero.root.position.set(0, 0, 4.2)
    this.scene.add(this.hero.root)
    this.arrow = node(this.scene)
    const tip = cone(this.arrow, 0, 0, 0.55, 0.19, 0.4, 0xff8a2a, { glow: 0.6 })
    tip.rotation.x = P / 2
    this.heading = P
    this.yaw = 0
    this.speed = 0
    this.target = null
    this.near = null
    this.sync(adv)
    this.follow(1, 1, true)
  }
  cog(p, r) {
    const s = new T.Shape()
    for (let j = 0; j < 9; j++) {
      const a = (j * Q) / 9
      for (const [k, h] of [[0, 0.72], [0.14, 1], [0.48, 1], [0.62, 0.72]]) {
        const b = a + (k * Q) / 9
        s[j === 0 && k === 0 ? 'moveTo' : 'lineTo'](r * h * Math.cos(b), r * h * Math.sin(b))
      }
    }
    const hole = new T.Path(); hole.absarc(0, 0, r * 0.3, 0, Q, true); s.holes.push(hole)
    const geo = new T.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: !A.quality.flat, bevelSize: 0.02, bevelThickness: 0.025, bevelSegments: 2 })
    geo.translate(0, 0, -0.06)
    A.add(p, geo, 0xffc21c, 0, 0, 0, { metal: 0.6, rough: 0.25, glow: 0.25 })
  }
  buildMachine(still) {
    const [x, z] = SPOTS.machine.at
    const stand = node(still, x, 0, z)
    stand.rotation.y = 0.3
    rbox(stand, 0, 0.13, 0, 4.6, 0.26, 1.5, 0xc9b08a, 0.09)
    for (const s of [-1, 1]) rbox(stand, s * 1.6, 0.55, -0.45, 0.2, 0.7, 0.2, 0x8a5a2c, 0.05)
    this.view = new MachineView(K.machineFor(this.w)).build()
    this.view.root.scale.setScalar(0.62)
    this.view.root.position.set(x, 1.82, z)
    this.view.root.rotation.y = 0.3
    this.scene.add(this.view.root)
  }
  buildHut(still) {
    const [x, z] = SPOTS.hut.at
    const g = node(still, x, 0, z)
    g.rotation.y = -0.34
    rbox(g, 0, 1.05, 0, 2.7, 2.1, 2.0, 0xffe0ae, 0.1)
    const roof = cyl(g, 0, 2.55, 0, 0, 2.3, 1.1, 0xe95f45, { flat: true }, 4)
    roof.rotation.y = P / 4; roof.scale.set(1.05, 1, 0.82)
    rbox(g, 0, 0.72, 1.02, 0.95, 1.45, 0.1, 0x2a7f78, 0.3)
    disc(g, 0.28, 0.7, 1.09, 0.06, 0.05, 0xffc93c, { metal: 0.6, rough: 0.3 })
    for (const s of [-1, 1]) { disc(g, s * 0.88, 1.35, 1.01, 0.27, 0.1, 0x8fe3ff, { glow: 0.45 }); torus(g, s * 0.88, 1.35, 1.07, 0.29, 0.055, 0xfff8e8) }
    const sign = node(g, 0, 2.05, 1.12)
    rbox(sign, 0, 0, 0, 1.0, 0.55, 0.09, 0xfff2d8, 0.08)
    const c = node(sign, 0, 0, 0.09); this.cog(c, 0.21)
    cyl(g, 0.9, 2.95, -0.3, 0.17, 0.2, 0.8, 0x8a6a5a)
    for (let i = 0; i < 3; i++) rbox(g, -1.55, 0.2 + i * 0.36, 0.7 - i * 0.05, 0.36, 0.34, 0.36, [0x2f8fe8, 0xffc93c, 0x46b85a][i], 0.05)
  }
  buildGate(still) {
    const [x, z] = SPOTS.gate.at
    const g = node(still, x, 0, z)
    for (const s of [-1, 1]) { cyl(g, s, 1.05, 0, 0.15, 0.19, 2.1, 0x8b68e6); sph(g, s, 2.2, 0, 0.22, 0xffc93c, { glow: 0.3 }) }
    torus(g, 0, 2.05, 0, 1.0, 0.11, 0xf2504b, null, P)
    for (let i = 0; i <= 8; i++) { const a = (i * P) / 8; star(g, Math.cos(a), 2.05 + Math.sin(a), 0.14, 0.12, i % 2 ? 0xffd23f : 0xffffff, 0.05) }
    star(g, 0, 2.45, 0, 0.36, 0xffc21c, 0.14, { glow: 0.5 })
  }
  buildDock(still) {
    for (let i = 0; i < 12; i++) rbox(still, 0, -0.06 - Math.max(0, i - 7) * 0.008, 9.0 + i * 0.46, 1.9, 0.12, 0.4, i % 2 ? 0xc58a4e : 0xd99a58, 0.04)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) cyl(still, s * 0.95, -0.32, 9.2 + i * 1.6, 0.09, 0.09, 1.0, 0x6b3f2a)
    this.boat = boat()
    this.boat.position.set(2.1, -0.45, 14.0)
    this.boat.rotation.y = -0.2
    this.scene.add(this.boat)
  }
  sync(adv) {
    const found = adv.cogs[this.w] || [], read = adv.notes[this.w] || []
    this.cogs.forEach(c => { if (!c.gone) c.g.visible = !found.includes(c.i) })
    this.signs.forEach(s => (s.mark.visible = !read.includes(s.i)))
    this.hero.setOutfit(G.OUTFITS[adv.outfit])
    this.todo = [
      ...this.cogs.filter(c => !found.includes(c.i)),
      ...this.signs.filter(s => !read.includes(s.i)),
    ]
  }
  // Where the walker may stand: on the grass or the dock, outside buildings.
  clampMove(x, z, fromX, fromZ) {
    if (z > 9.3 && Math.abs(x) < 0.8) return [x, Math.min(z, 13.6)]
    for (const [cx, cz, cr] of this.solids) {
      const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz), min = cr + 0.28
      if (d < min) { const k = min / (d || 0.001); x = cx + dx * k; z = cz + dz * k }
    }
    const d = Math.hypot(x, z), limit = R * 0.79
    if (d > limit) { x *= limit / d; z *= limit / d }
    return [x, z]
  }
  walkTo(ray) {
    const hit = new T.Vector3()
    if (ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), hit)) {
      this.target = [hit.x, hit.z]
      this.ping = 0.6
      if (!this.marker) { this.marker = torus(this.scene, 0, 0.05, 0, 0.3, 0.045, 0xffffff, { glow: 1 }); this.marker.rotation.x = P / 2 }
      this.marker.position.set(hit.x, 0.05, hit.z)
    }
  }
  follow(dt, aspect, snap) {
    const p = this.hero.root.position
    const narrow = Math.max(1, Math.min(1.4, 0.85 / aspect))
    const want = new T.Vector3(p.x + Math.sin(this.yaw) * 9.2 * narrow, 5.6 * narrow, p.z + Math.cos(this.yaw) * 9.2 * narrow)
    if (snap) this.camera.position.copy(want)
    else this.camera.position.lerp(want, 1 - Math.exp(-dt * 6))
    this.camera.lookAt(p.x - Math.sin(this.yaw) * 1.6, 1.15, p.z - Math.cos(this.yaw) * 1.6)
  }
  // input: {x, y} from the stick or keys, each -1..1
  tick(dt, time, size, input, events) {
    const p = this.hero.root.position
    let mx = 0, mz = 0
    const len = Math.hypot(input.x, input.y)
    if (len > 0.12) {
      this.target = null
      const c = Math.cos(this.yaw), s = Math.sin(this.yaw), k = Math.min(1, len) / len
      mx = (input.x * c + input.y * s) * k
      mz = (-input.x * s + input.y * c) * k
    } else if (this.target) {
      const dx = this.target[0] - p.x, dz = this.target[1] - p.z, d = Math.hypot(dx, dz)
      if (d < 0.15) this.target = null
      else { mx = dx / d; mz = dz / d }
    }
    const want = Math.hypot(mx, mz)
    this.speed += (want - this.speed) * Math.min(1, dt * 10)
    if (want > 0.05) {
      const [nx, nz] = this.clampMove(p.x + mx * 4.3 * dt, p.z + mz * 4.3 * dt)
      if (this.target && Math.hypot(nx - p.x, nz - p.z) < 1.2 * dt) this.target = null
      p.x = nx; p.z = nz
      const h = Math.atan2(mx, mz)
      let d = ((h - this.heading + P * 3) % Q) - P
      this.heading += d * Math.min(1, dt * 12)
    } else if (time > 0) {
      // turn to face the camera when resting
      let d = ((this.yaw - this.heading + P * 3) % Q) - P
      this.heading += d * Math.min(1, dt * 1.2)
    }
    this.hero.root.rotation.y = this.heading
    p.y = p.z > 9.3 && Math.abs(p.x) < 0.95 ? 0.02 : 0
    this.hero.update(dt, time, this.speed, false)
    this.follow(dt, size.aspect)
    this.light.key.position.set(p.x - 7, 13, p.z + 8)
    this.light.key.target.position.set(p.x, 0, p.z)
    this.sea.tick(time)
    this.isle.tick(time)
    this.view.update({ theta: time * 1.6, time, sensing: Math.sin(time * 3) > 0 })
    if (this.marker) { this.ping -= dt; this.marker.visible = this.ping > 0 || !!this.target; this.marker.scale.setScalar(1 + Math.max(0, this.ping)) }

    for (const c of this.cogs) {
      c.spin.rotation.y = time * 2 + c.i
      c.g.position.y = 0.75 + Math.sin(time * 2.6 + c.i * 2) * 0.1
      if (c.gone) {
        c.gone += dt
        c.g.position.y += c.gone * 3
        c.g.scale.setScalar(Math.max(0.01, 1.4 - c.gone * 1.4))
        if (c.gone > 1) { c.gone = 0; c.g.visible = false; c.g.scale.setScalar(1) }
      } else if (c.g.visible && Math.hypot(p.x - c.x, p.z - c.z) < 0.85) {
        c.gone = 0.001
        this.hero.cheer()
        events.cog(c.i)
      }
    }
    for (const s of this.signs) s.mark.position.y = 1.62 + Math.sin(time * 3 + s.i) * 0.07
    let near = null, best = 1e9
    const consider = (kind, x, z, reach, i) => {
      const d = Math.hypot(p.x - x, p.z - z)
      if (d < reach && d / reach < best) { best = d / reach; near = { kind, i } }
    }
    for (const [kind, s] of Object.entries(SPOTS)) consider(kind, s.at[0], s.at[1], s.reach)
    for (const s of this.signs) consider('sign', s.x, s.z, 1.35, s.i)
    if (near?.kind !== this.near?.kind || near?.i !== this.near?.i) { this.near = near; events.near(near) }
    // arrow toward the closest thing still to find
    let goal = null, gd = 1e9
    for (const t of this.todo) { const d = Math.hypot(p.x - t.x, p.z - t.z); if (d < gd) { gd = d; goal = t } }
    this.arrow.visible = !!goal && gd > 2.2
    if (goal) {
      this.arrow.position.set(p.x, 0.16, p.z)
      this.arrow.rotation.y = Math.atan2(goal.x - p.x, goal.z - p.z)
      this.arrow.children[0].position.z = 0.95 + Math.sin(time * 5) * 0.12
    }
    this.butterflies.forEach(({ g, i }) => {
      const t = time * 0.4 + i * 2.3
      g.position.set(Math.cos(t) * (3 + i * 0.8) + Math.sin(t * 2.7), 0.9 + Math.sin(t * 3.1) * 0.35, Math.sin(t * 0.8) * (3 + i * 0.6))
      g.rotation.y = -t
      g.children.forEach((w, j) => (w.rotation.z = (j ? -1 : 1) * Math.abs(Math.sin(time * 9 + i)) * 0.9))
    })
    const u = (time % 6) / 1.4
    this.fish.visible = u < 1
    if (u < 1) {
      const side = Math.floor(time / 6) % 2 ? 1 : -1
      this.fish.position.set(side * (5 + u * 2) , -0.8 + Math.sin(u * P) * 1.6, 14.8)
      this.fish.rotation.z = side * (0.9 - u * 1.8)
      this.fish.rotation.y = side < 0 ? P : 0
    }
    this.boat.position.y = -0.45 + Math.sin(time * 2) * 0.05
  }
  dispose() {
    A.dispose(this.view.root)
    this.view.root.removeFromParent()
    A.dispose(this.scene)
  }
}
