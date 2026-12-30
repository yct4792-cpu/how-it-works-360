// 3D parts for the island machines. Positions and speeds all come from mech.js.
import * as T from 'three'
import * as A from './art.js'
import * as K from './mech.js'

const { P, Q, rbox, box, disc, cyl, sph, egg, cone, torus, capsule, tube, node, strut, texture } = A
const STEEL = { metal: 0.55, rough: 0.3 }
const C = {
  navy: 0x23395d, steel: 0xc9d6df, dark: 0x4a5d73, orange: 0xff8a2a, teal: 0x17b0a3, gold: 0xffc93c, red: 0xf2504b,
  blue: 0x2f8fe8, purple: 0x8b68e6, pink: 0xff7ea6, green: 0x46b85a, white: 0xfdfcf6, wood: 0xd99a58, cream: 0xffe3ad,
}
const GEAR_COLOR = { driver: C.orange, pinion: C.teal, leggear: C.teal, input: C.orange, idler: C.gold, output: C.blue, wormwheel: C.gold, drive: C.orange, lower: C.orange, upper: C.blue }

// ---------- reusable shapes ----------
export function gearMesh(p, t, color, depth = 0.22) {
  const r = K.pitch(t), m = K.MODULE, s = new T.Shape()
  const tip = r + m * 0.82, root = r - m * 1.0, step = Q / t
  for (let j = 0; j < t; j++) {
    const a = j * step
    const pts = [[root, -0.32], [r, -0.25], [tip, -0.13], [tip, 0.13], [r, 0.25], [root, 0.32], [root, 0.5]]
    pts.forEach(([rr, k], i) => s[j === 0 && i === 0 ? 'moveTo' : 'lineTo'](rr * Math.cos(a + k * step), rr * Math.sin(a + k * step)))
  }
  const holes = t >= 20 ? (t >= 36 ? 6 : 5) : 0
  for (let j = 0; j < holes; j++) {
    const h = new T.Path(), a = (j * Q) / holes
    h.absarc(0.57 * r * Math.cos(a), 0.57 * r * Math.sin(a), r * (holes === 6 ? 0.2 : 0.19), 0, Q, true)
    s.holes.push(h)
  }
  const geo = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !A.quality.flat, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2, curveSegments: A.quality.low ? 4 : 10 })
  geo.translate(0, 0, -depth / 2)
  A.add(p, geo, color, 0, 0, 0, { metal: 0.35, rough: 0.34 })
  disc(p, 0, 0, depth / 2 + 0.03, Math.min(r * 0.32, 0.24), 0.08, C.navy, STEEL)
  disc(p, 0, 0, depth / 2 + 0.09, Math.min(r * 0.16, 0.1), 0.06, C.steel, STEEL, 6)
  rbox(p, 0, r * 0.68, depth / 2 + 0.03, 0.07, Math.min(0.24, r * 0.3), 0.03, C.white, 0.02)
}
// `open` leaves gaps between the spokes so a gear on the same axle stays visible.
function tyre(p, r, color = C.red, open = false) {
  torus(p, 0, 0, 0, r * 0.83, r * 0.17, 0x26303f, { rough: 0.85 })
  if (open) {
    torus(p, 0, 0, 0, r * 0.68, r * 0.05, C.white)
    for (let i = 0; i < 4; i++) { const b = rbox(p, 0, 0, 0.02, r * 0.06, r * 1.34, r * 0.05, i % 2 ? C.white : C.gold, 0.015); b.rotation.z = (i * P) / 4 }
    disc(p, 0, 0, r * 0.08, r * 0.13, r * 0.12, color)
    sph(p, 0, r * 0.68, r * 0.08, r * 0.07, C.gold)
    return
  }
  disc(p, 0, 0, 0, r * 0.66, r * 0.14, C.white)
  torus(p, 0, 0, r * 0.08, r * 0.52, r * 0.055, color)
  for (let i = 0; i < 5; i++) { const b = rbox(p, 0, 0, r * 0.1, r * 0.11, r * 1.0, r * 0.07, C.steel, 0.02, STEEL); b.rotation.z = (i * P) / 5 }
  disc(p, 0, 0, r * 0.16, r * 0.17, r * 0.14, color)
  sph(p, 0, r * 0.55, r * 0.12, r * 0.07, C.gold)
}
function motorBody(p) {
  disc(p, 0, 0, -0.26, 0.4, 0.3, 0x2e9e87, { metal: 0.3, rough: 0.35 })
  for (let i = 0; i < 10; i++) { const a = (i * Q) / 10, f = rbox(p, 0.41 * Math.cos(a), 0.41 * Math.sin(a), -0.27, 0.12, 0.06, 0.24, 0x1f7565, 0.02); f.rotation.z = a }
  torus(p, 0, 0, -0.11, 0.33, 0.035, C.gold, STEEL)
  disc(p, 0, 0, -0.02, 0.07, 0.34, C.steel, STEEL)
  rbox(p, 0, -0.44, -0.3, 0.55, 0.2, 0.24, C.navy, 0.05)
  for (const s of [-1, 1]) tube(p, [[s * 0.15, -0.5, -0.3], [s * 0.3, -0.72, -0.34], [s * 0.55, -0.82, -0.38]], 0.028, s < 0 ? C.red : C.navy)
}
function pulleyWheel(p, r, color, depth = 0.34) {
  disc(p, 0, 0, 0, r * 0.86, depth * 0.72, color, { metal: 0.3, rough: 0.4 })
  for (const s of [-1, 1]) { disc(p, 0, 0, s * depth * 0.45, r, depth * 0.14, C.steel, STEEL) }
  for (let i = 0; i < 3; i++) { const b = rbox(p, 0, 0, depth * 0.54, 0.05, r * 1.5, 0.03, C.navy, 0.015); b.rotation.z = (i * P) / 3 }
  disc(p, 0, 0, depth * 0.6, r * 0.2, 0.08, C.gold, STEEL)
}
export function animalFace(p, bunny, s = 1) {
  const a = node(p)
  a.scale.setScalar(s)
  egg(a, 0, 0, 0, 0.36, 0.33, 0.32, C.white)
  for (const j of [-1, 1]) {
    egg(a, j * (bunny ? 0.17 : 0.26), bunny ? 0.46 : 0.27, -0.06, bunny ? 0.1 : 0.12, bunny ? 0.28 : 0.12, 0.09, bunny ? C.white : C.navy).rotation.z = -j * 0.18
    if (bunny) egg(a, j * 0.175, 0.48, 0.02, 0.048, 0.19, 0.035, C.pink).rotation.z = -j * 0.18
    else egg(a, j * 0.15, 0.04, 0.26, 0.11, 0.115, 0.05, C.navy)
    sph(a, j * 0.135, 0.05, 0.31, 0.042, 0x10182e)
    sph(a, j * 0.12, 0.075, 0.345, 0.014, 0xffffff, { glow: 0.6 })
    egg(a, j * 0.22, -0.08, 0.25, 0.06, 0.035, 0.03, C.pink)
  }
  egg(a, 0, -0.05, 0.32, 0.055, 0.037, 0.033, bunny ? C.pink : C.navy)
  for (const j of [-1, 1]) egg(a, j * 0.03, -0.11, 0.31, 0.04, 0.013, 0.015, C.navy).rotation.z = j * 0.4
  return a
}
function woodBoard(p, w, h, cx, cy, tint = 0xf0c48a) {
  const wood = texture('wood')
  rbox(p, cx, cy, -0.56, w, h, 0.18, tint, 0.09, { tex: wood, rough: 0.7 })
  for (const s of [-1, 1]) {
    rbox(p, cx, cy + (s * h) / 2, -0.5, w + 0.16, 0.14, 0.26, 0xb9743c, 0.06)
    rbox(p, cx + (s * w) / 2, cy, -0.5, 0.14, h + 0.16, 0.26, 0xb9743c, 0.06)
    for (const u of [-1, 1]) disc(p, cx + (s * (w - 0.36)) / 2, cy + (u * (h - 0.36)) / 2, -0.44, 0.07, 0.08, C.steel, STEEL, 6)
  }
}
const axle = (p, x, y) => { disc(p, x, y, -0.3, 0.055, 0.62, C.steel, STEEL, 12); disc(p, x, y, -0.45, 0.14, 0.06, C.dark, STEEL, 6) }

// ---------- machine-specific scenery that belongs to the frame ----------
const FRAMES = {
  gearbox(g) { woodBoard(g, 6.2, 4.2, 0.1, 0.1)
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) box(g, 2.3 + i * 0.14, 1.7 - j * 0.14, -0.45, 0.14, 0.14, 0.04, (i + j) % 2 ? C.navy : C.white) },
  cam(g) { woodBoard(g, 4.8, 4.4, 0, 0.15, 0xffd3a0); axle(g, 0, -0.55)
    rbox(g, 0, -1.75, -0.2, 2.6, 0.26, 0.8, C.purple, 0.1)
    for (let i = -1; i <= 1; i += 2) rbox(g, i * 1.15, -0.4, -0.3, 0.16, 2.5, 0.3, C.purple, 0.06)
    rbox(g, -1.0, 0.82, -0.2, 0.4, 0.1, 0.3, C.purple, 0.04); rbox(g, 1.0, 0.82, -0.2, 0.4, 0.1, 0.3, C.purple, 0.04) },
  pulley(g) { woodBoard(g, 6.0, 4.6, -0.1, 0.1, 0xbfe0f2)
    rbox(g, -0.1, 2.12, -0.15, 5.8, 0.26, 0.55, C.red, 0.08)
    for (let i = -2.7; i <= 2.6; i += 0.6) disc(g, i, 2.12, 0.14, 0.055, 0.05, C.gold, STEEL, 6)
    rbox(g, 0.35, 1.84, -0.22, 0.16, 0.56, 0.12, C.dark, 0.04, STEEL)
    rbox(g, -0.1, -2.02, 0, 5.8, 0.2, 1.1, 0xb97c47, 0.06, { tex: texture('wood') })
    for (const [x, c] of [[2.3, C.purple], [1.7, C.teal]]) { rbox(g, x, -1.7, -0.1, 0.45, 0.45, 0.45, c, 0.06); rbox(g, x, -1.7, -0.1, 0.1, 0.47, 0.47, C.gold, 0.02) } },
  chain(g) { woodBoard(g, 6.4, 4.4, -0.1, 0.1, 0xcdeffd)
    const a = Math.atan2(1.8, 3.5)
    for (const off of [0.72, 0.9]) { const r = rbox(g, -0.15, 0 + off, -0.28, 4.7, 0.09, 0.1, C.red, 0.03); r.rotation.z = a }
    for (let i = 0; i < 6; i++) { const x = -1.9 + i * 0.7, y = -0.9 + (x + 1.9) * (1.8 / 3.5); rbox(g, x, (y - 2.0) / 2 - 0.16, -0.38, 0.11, y + 2.0 - 0.34, 0.11, C.teal, 0.04) }
    rbox(g, -0.1, -2.0, -0.1, 5.8, 0.2, 0.7, C.green, 0.06) },
  walker(g) {
    woodBoard(g, 6.6, 4.6, 0.1, 0.0, 0xd8f0b0)
    rbox(g, 0.1, -2.08, -0.05, 6.4, 0.2, 1.3, 0xc58a4e, 0.06, { tex: texture('wood') })
    const jade = 0x22b99a, deep = 0x0f7c72, coral = 0xff6a32
    egg(g, -0.15, 0.1, -0.38, 1.62, 1.08, 0.2, jade)
    egg(g, 0.55, -0.25, -0.28, 0.82, 0.62, 0.14, C.cream)
    g.userData.tail = []
    for (let i = 0; i < 6; i++) { const x = -1.75 - i * 0.24, y = 0.0 + i * i * 0.022; const t = sph(g, x, y, -0.36, 0.34 - i * 0.043, i % 2 ? deep : jade); t.userData.dynamic = true; t.userData.y = y; g.userData.tail.push(t) }
    for (let i = 0; i < 6; i++) { const x = -1.35 + i * 0.42, y = 1.14 - 0.11 * Math.abs(i - 2.5); cone(g, x, y, -0.36, 0.14, 0.34, coral) }
    const head = node(g, 1.82, 1.22, -0.2)
    rbox(head, 0, 0, 0, 1.15, 0.92, 0.55, jade, 0.3)
    rbox(head, 0.45, -0.18, 0.03, 0.9, 0.5, 0.52, 0x52dcbc, 0.2)
    rbox(head, 0.36, -0.46, 0.0, 0.86, 0.17, 0.44, C.cream, 0.08)
    for (let i = 0; i < 4; i++) cone(head, 0.3 + i * 0.16, -0.37, 0.24, 0.04, 0.11, C.white).rotation.z = P
    const eye = node(head, -0.02, 0.16, 0.3)
    egg(eye, 0, 0, 0, 0.21, 0.25, 0.09, C.white); egg(eye, 0.035, -0.01, 0.07, 0.125, 0.155, 0.055, 0x123a5c)
    sph(eye, 0.0, 0.065, 0.13, 0.04, 0xffffff, { glow: 0.7 })
    eye.userData.dynamic = true; g.userData.eye = eye
    egg(head, 0.82, -0.02, 0.25, 0.055, 0.04, 0.03, deep)
    egg(head, -0.14, -0.14, 0.29, 0.11, 0.06, 0.03, C.pink)
    for (let i = 0; i < 3; i++) cone(head, -0.35 + i * 0.27, 0.54, 0, 0.11, 0.24, coral)
    const neck = strut(g, [0.9, 0.55, -0.36], [1.62, 1.02, -0.3], 0.46, jade); neck.userData.dynamic = false
  },
  idler(g) { woodBoard(g, 6.4, 4.0, 0.1, 0.1, 0xd6dee8)
    rbox(g, 0.1, -1.86, -0.1, 6.2, 0.18, 0.75, 0x57606e, 0.05)
    for (let i = -6; i <= 6; i += 2) box(g, i * 0.45, -1.76, 0.1, 0.45, 0.02, 0.09, C.white) },
  screw(g) { woodBoard(g, 5.6, 4.6, 0.2, 0.1, 0xcfe6fb)
    egg(g, 0.3, 1.92, -0.18, 2.7, 0.34, 0.42, C.white, { metal: 0.25, rough: 0.35 })
    for (let i = -4; i <= 4; i++) disc(g, 0.3 + i * 0.45, 1.93, 0.22, 0.065, 0.05, C.blue)
    rbox(g, 0.2, -1.98, -0.05, 5.4, 0.18, 0.9, 0x4a5568, 0.04)
    for (let i = -4; i <= 4; i += 2) box(g, i * 0.55, -1.88, 0.18, 0.55, 0.02, 0.1, C.white)
    rbox(g, -0.7, -1.02, -0.2, 0.42, 0.16, 0.4, C.dark, 0.04, STEEL)
    disc(g, 0.85, 1.45, -0.16, 0.15, 0.3, C.dark, STEEL) },
  conveyor(g) { woodBoard(g, 6.6, 4.4, 0, 0.1, 0xffd9e4)
    for (const x of [-1.9, 1.9]) { rbox(g, x, -1.3, -0.25, 0.2, 1.4, 0.25, C.dark, 0.05, STEEL); axle(g, x, -0.4) }
    rbox(g, 0, -2.02, -0.1, 6.2, 0.18, 0.8, C.teal, 0.05)
    rbox(g, 0, 1.55, -0.1, 1.15, 0.72, 0.62, C.pink, 0.2); rbox(g, 0, 1.55, 0.24, 0.82, 0.36, 0.04, C.white, 0.02)
    cyl(g, 0, 1.08, 0.05, 0.22, 0.09, 0.34, C.white)
    rbox(g, 0, 2.02, -0.1, 0.8, 0.22, 0.5, C.purple, 0.09)
    sph(g, -0.22, 2.2, -0.1, 0.17, C.pink); sph(g, 0.2, 2.2, -0.1, 0.17, 0x8ee6c1); sph(g, 0, 2.38, -0.1, 0.17, C.cream) },
  engine(g) { woodBoard(g, 6.6, 4.3, -0.1, 0.15, 0xf6cf9e)
    rbox(g, -0.2, -1.2, -0.2, 5.6, 0.3, 0.7, C.red, 0.08)
    const boil = cyl(g, -0.95, 1.38, -0.28, 0.52, 0.52, 2.5, 0x2b6fbf, { metal: 0.35, rough: 0.35 }); boil.rotation.z = P / 2
    for (const x of [-2.1, -0.95, 0.2]) { const t = torus(g, x, 1.38, -0.28, 0.53, 0.05, C.gold, STEEL); t.rotation.y = P / 2 }
    cyl(g, -1.8, 2.1, -0.3, 0.24, 0.15, 0.6, C.navy); cyl(g, -1.8, 2.43, -0.3, 0.3, 0.3, 0.1, C.gold, STEEL)
    sph(g, -0.6, 1.92, -0.28, 0.24, C.gold, STEEL)
    for (const x of [-2.0, -0.4, 1.35]) { const w = torus(g, x, -1.6, 0.1, 0.34, 0.09, C.navy); w.position.z = 0.15; disc(g, x, -1.6, 0.15, 0.12, 0.14, C.gold, STEEL) }
    rbox(g, -0.1, -2.02, 0.1, 6.2, 0.12, 0.2, C.dark, 0.03, STEEL)
    for (const y of [0.3, -0.3]) rbox(g, -0.28, y, 0.02, 0.9, 0.07, 0.24, C.steel, 0.02, STEEL) },
  crane(g) { woodBoard(g, 6.4, 4.8, 0.3, -0.05, 0xfde3a7)
    rbox(g, 0.3, -2.12, -0.05, 6.2, 0.22, 1.1, 0xe2b065, 0.07)
    for (const x of [-0.2, 0.2]) rbox(g, x, -0.3, -0.18, 0.09, 3.5, 0.12, C.gold, 0.03)
    for (let i = 0; i < 8; i++) { const s = rbox(g, 0, -1.8 + i * 0.42, -0.18, 0.54, 0.06, 0.08, C.gold, 0.02); s.rotation.z = (i % 2 ? 1 : -1) * 0.7 }
    rbox(g, 0, -1.96, -0.15, 0.95, 0.16, 0.6, C.dark, 0.05)
    cone(g, 0, 2.3, -0.18, 0.2, 0.36, C.red)
    for (const y of [1.55, 1.98]) rbox(g, 0.45, y, -0.2, 4.0, 0.08, 0.12, C.gold, 0.03)
    for (let i = 0; i < 9; i++) { const s = rbox(g, -1.32 + i * 0.44, 1.765, -0.2, 0.05, 0.56, 0.07, C.gold, 0.015); s.rotation.z = (i % 2 ? 1 : -1) * 0.75 }
    rbox(g, -0.35, 1.42, -0.1, 0.5, 0.34, 0.4, C.blue, 0.08) },
  worm(g) { woodBoard(g, 5.8, 5.0, 0, 0.35, 0x33477a)
    for (let i = 0; i < 42; i++) { const r = A.rng(i + 9); sph(g, -2.7 + r() * 5.4, -1.3 + r() * 3.9, -0.45, 0.012 + r() * 0.02, 0xffffff, { glow: 1 }) }
    rbox(g, -0.2, -1.62, -0.2, 3.9, 0.3, 0.8, C.dark, 0.1, STEEL)
    for (const x of [-1.25, 0.95]) rbox(g, x, -1.28, -0.15, 0.2, 0.55, 0.4, C.steel, 0.05, STEEL) },
  traction(g) { woodBoard(g, 4.4, 5.0, 0, 0.0, 0xdbeeff)
    for (const x of [-1.12, -0.04, 0.12, 0.98]) rbox(g, x, -0.3, -0.34, 0.07, 3.9, 0.1, C.dark, 0.02, STEEL)
    for (let i = 0; i < 4; i++) { rbox(g, -1.55, -1.7 + i * 1.0, -0.2, 0.7, 0.09, 0.45, C.purple, 0.03); box(g, -1.8, -1.45 + i * 1.0, -0.4, 0.08, 0.42, 0.05, C.gold) }
    rbox(g, 0, -2.3, -0.1, 3.6, 0.2, 0.8, C.dark, 0.05)
    rbox(g, 0, 2.18, -0.2, 2.0, 0.2, 0.6, C.red, 0.06) },
  ferris(g) { woodBoard(g, 6.0, 5.0, 0, 0.1, 0x2c3e72)
    for (let i = 0; i < 36; i++) { const r = A.rng(i + 3); sph(g, -2.8 + r() * 5.6, -1.8 + r() * 4.2, -0.45, 0.012 + r() * 0.018, 0xffffff, { glow: 1 }) }
    for (const s of [-1, 1]) { const leg = strut(g, [s * 1.5, -2.2, -0.32], [0, 0.5, -0.32], 0.17, C.teal); leg.userData.dynamic = false }
    rbox(g, 0, -2.28, -0.1, 4.2, 0.2, 0.8, C.red, 0.06)
    disc(g, 0, 0.5, -0.18, 0.16, 0.3, C.dark, STEEL) },
}

// Closed path around two equal wheels: returns a point and direction at distance d.
export function loopPath(a, b, r) {
  const ux = b[0] - a[0], uy = b[1] - a[1], L = Math.hypot(ux, uy), cx = ux / L, cy = uy / L, nx = -cy, ny = cx
  const total = 2 * L + Q * r
  return { L, total, at(d) {
    let s = ((d % total) + total) % total
    if (s < L) return [a[0] + nx * r + cx * s, a[1] + ny * r + cy * s, Math.atan2(cy, cx)]
    s -= L
    if (s < P * r) { const t = P / 2 - s / r, base = Math.atan2(cy, cx); return [b[0] + r * Math.cos(base + t), b[1] + r * Math.sin(base + t), base + t - P / 2] }
    s -= P * r
    if (s < L) return [b[0] - nx * r - cx * s, b[1] - ny * r - cy * s, Math.atan2(-cy, -cx)]
    s -= L
    const t = -P / 2 - s / r, base = Math.atan2(cy, cx)
    return [a[0] + r * Math.cos(base + t), a[1] + r * Math.sin(base + t), base + t - P / 2]
  } }
}
const wrapRadius = q => (q.t ? K.pitch(q.t) : q.r)

// Each builder draws one part into `g` and may return a per-frame update(state).
const BUILD = {
  frame(g, p, ctx) {
    FRAMES[ctx.cfg.machine.key](g)
    const eye = g.userData.eye, tail = g.userData.tail
    // Blinking and tail swing are decoration; the legs are what the gears really drive.
    if (eye) return s => {
      eye.scale.y = (s.time * 0.8) % 4 > 3.82 ? 0.12 : 1
      const step = ctx.cfg.have.has('leggear') ? K.angleOf(ctx.cfg, 'leggear', s.theta) : 0
      tail.forEach((t, i) => (t.position.y = t.userData.y + Math.sin(step * 2 - i * 0.6) * 0.022 * (i + 1)))
    }
  },
  motor(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, 0)
    motorBody(g)
  },
  gear(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, 0)
    if (p.rim) return rimGear(g, p, ctx)
    disc(g, 0, 0, -0.3, 0.055, 0.6, C.steel, STEEL, 12); disc(g, 0, 0, -0.45, 0.14, 0.06, C.dark, STEEL, 6)
    const spin = node(g)
    gearMesh(spin, p.t, GEAR_COLOR[p.id] || C.gold, p.sprocket ? 0.12 : 0.22)
    spin.userData.spin = true
    A.bake(spin)
    const sign = p.sprocket ? -1 : 1
    return s => (spin.rotation.z = sign * K.angleOf(ctx.cfg, p.id, s.theta))
  },
  wheel(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, p.z || 0.5)
    const spin = node(g)
    tyre(spin, p.r, ctx.cfg.machine.key === 'idler' ? C.blue : C.red, true)
    A.bake(spin)
    disc(g, 0, 0, -0.22, 0.05, 0.4, C.steel, STEEL)
    return s => (spin.rotation.z = K.angleOf(ctx.cfg, p.id, s.theta))
  },
  cam(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, 0)
    const spin = node(g)
    disc(spin, p.e, 0, 0, p.base, 0.26, C.orange, { metal: 0.3, rough: 0.35 })
    torus(spin, p.e, 0, 0.14, p.base * 0.72, 0.025, C.cream)
    disc(spin, 0, 0, 0.17, 0.13, 0.08, C.navy, STEEL)
    disc(spin, p.e, 0, 0.15, 0.04, 0.04, C.white)
    A.bake(spin)
    return s => (spin.rotation.z = K.angleOf(ctx.cfg, p.id, s.theta))
  },
  guide(g, p, ctx) {
    for (const s of [-1, 1]) rbox(g, s * 0.24, 0.82, 0, 0.2, 0.34, 0.34, C.teal, 0.06, STEEL)
    for (const s of [-1, 1]) disc(g, s * 0.26, 0.82, 0.19, 0.04, 0.04, C.gold, STEEL, 6)
  },
  follower(g, p, ctx) {
    const inner = node(g)
    rbox(inner, 0, 0.06, 0, 1.1, 0.12, 0.3, C.steel, 0.04, STEEL)
    rbox(inner, 0, 0.72, 0, 0.18, 1.24, 0.18, C.steel, 0.05, STEEL)
    for (let i = 0; i < 4; i++) box(inner, 0, 0.35 + i * 0.22, 0.095, 0.19, 0.03, 0.01, C.dark)
    A.bake(inner)
    return s => {
      const has = ctx.cfg.have.has(p.on)
      const h = has ? K.followerHeight(ctx.cfg, p.on, s.theta) : -0.55 + 0.62
      const guided = ctx.cfg.have.has(p.guide)
      inner.position.set(guided ? 0 : 0.18, h, 0)
      inner.rotation.z = guided ? 0 : -0.3 + 0.05 * Math.sin(s.theta * 3)
    }
  },
  rider(g, p, ctx) {
    const inner = node(g)
    rbox(inner, 0, 0, 0, 0.95, 0.14, 0.55, C.teal, 0.06)
    const bunny = animalFace(inner, true, 0.8); bunny.position.set(0, 0.36, 0.05)
    A.bake(inner)
    const f = ctx.cfg.parts.follower, cam = ctx.cfg.parts.cam
    return s => {
      const h = ctx.cfg.have.has('cam') ? K.followerHeight(ctx.cfg, 'cam', s.theta) : 0.07
      const guided = ctx.cfg.have.has(f.guide)
      inner.position.set(guided ? 0 : 0.6, h + 1.4 - (guided ? 0 : 0.1), 0)
      inner.rotation.z = guided ? 0 : -0.3
    }
  },
  drum(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, 0)
    const spin = node(g)
    disc(spin, 0, 0, 0.06, p.r, 0.34, C.orange)
    for (let i = 0; i < 4; i++) torus(spin, 0, 0, -0.05 + i * 0.075, p.r + 0.012, 0.022, C.cream)
    for (const z of [-0.14, 0.27]) { disc(spin, 0, 0, z, p.r + 0.13, 0.05, C.steel, STEEL); for (let i = 0; i < 3; i++) { const a = (i * Q) / 3; disc(spin, p.r * 0.65 * Math.cos(a), p.r * 0.65 * Math.sin(a), z + 0.03, 0.035, 0.02, C.navy) } }
    rbox(spin, 0, p.r * 0.6, 0.31, 0.05, p.r, 0.02, C.navy, 0.01)
    A.bake(spin)
    return s => (spin.rotation.z = K.angleOf(ctx.cfg, p.id, s.theta))
  },
  sheave(g, p, ctx) {
    const [x, y] = p.drive ? K.positionOf(ctx.cfg, p.id) : p.at
    g.position.set(x, y, 0)
    const spin = node(g)
    pulleyWheel(spin, p.r, p.drive ? C.orange : C.blue, 0.22)
    A.bake(spin)
    const l = ctx.cfg.parts.box || ctx.cfg.parts.hook
    return s => {
      if (p.drive) spin.rotation.z = -K.angleOf(ctx.cfg, p.id, s.theta)
      else if (l && ctx.cfg.have.has(l.rope)) spin.rotation.z = -(K.loadHeight(ctx.cfg, l.id, s.theta) * l.strands) / p.r
    }
  },
  load(g, p, ctx) {
    const key = ctx.cfg.machine.key, inner = node(g)
    if (key === 'pulley') {
      const wheels = p.strands === 4 ? 2 : p.strands === 2 ? 1 : 0
      rbox(inner, 0, 0, 0, 0.92, 0.72, 0.6, C.purple, 0.1)
      rbox(inner, 0, 0, 0, 0.16, 0.74, 0.62, C.gold, 0.03); rbox(inner, 0, 0.1, 0, 0.94, 0.14, 0.62, C.gold, 0.03)
      for (const s of [-1, 1]) egg(inner, s * 0.14, 0.43, 0.12, 0.16, 0.09, 0.08, C.gold).rotation.z = s * 0.5
      for (let i = 0; i < wheels; i++) { const x = wheels === 1 ? 0 : (i - 0.5) * 0.46; torus(inner, x, 0.56, 0, 0.13, 0.05, C.steel, STEEL); box(inner, x, 0.44, 0, 0.05, 0.2, 0.05, C.dark) }
      if (!wheels) torus(inner, 0, 0.48, 0, 0.09, 0.03, C.steel, STEEL)
    } else if (key === 'crane') {
      rbox(inner, 0, -0.34, 0.05, 1.15, 0.2, 0.28, C.red, 0.03)
      for (const s of [-1, 1]) { const w = strut(inner, [0, 0, 0.05], [s * 0.45, -0.25, 0.05], 0.035, C.dark); w.userData.dynamic = false }
      torus(inner, 0, 0.02, 0.05, 0.09, 0.035, C.gold, STEEL, P * 1.5)
    } else {
      rbox(inner, 0, 0, 0.02, 0.86, 1.0, 0.55, C.teal, 0.1)
      rbox(inner, 0, -0.06, 0.3, 0.6, 0.68, 0.03, 0xbfe9ff, 0.02)
      box(inner, 0, -0.06, 0.32, 0.025, 0.68, 0.01, C.navy)
      rbox(inner, 0, 0.53, 0.02, 0.94, 0.1, 0.6, C.gold, 0.03)
      const panda = animalFace(inner, false, 0.55); panda.position.set(0, -0.12, 0.2)
    }
    A.bake(inner)
    const x0 = key === 'pulley' ? 0.35 + 0.32 : key === 'crane' ? 2.4 + 0.2 : -0.4
    const y0 = key === 'pulley' ? -1.5 : key === 'crane' ? -1.4 : -1.45
    return s => {
      let y = y0 + K.loadHeight(ctx.cfg, p.id, s.theta) + (s.drift || 0)
      inner.position.set(x0, Math.min(y, key === 'pulley' ? 0.55 : key === 'crane' ? 1.15 : 0.95), 0)
      ctx.state.loadX = x0; ctx.state.loadY = inner.position.y
    }
  },
  rope(g, p, ctx) {
    const key = ctx.cfg.machine.key, col = key === 'pulley' ? 0xc58a3e : C.navy, w = key === 'pulley' ? 0.045 : 0.035
    const l = ctx.cfg.parts.box || ctx.cfg.parts.hook || ctx.cfg.parts.cabin
    const lines = Array.from({ length: 6 }, () => strut(g, [0, 0, 0], [0, 0.1, 0], w, col))
    const set = (i, a, b) => { lines[i].visible = true; lines[i].set(a, b) }
    return s => {
      lines.forEach(m => (m.visible = false))
      const x = ctx.state.loadX ?? 0, y = ctx.state.loadY ?? -1.4
      if (key === 'traction') {
        const cy = ctx.state.counterY ?? 0
        set(0, [-0.4, 1.5, 0.05], [x, y + 0.56, 0.05]); set(1, [0.4, 1.5, 0.05], [0.55, cy + 0.45, 0.05])
        set(2, [-0.4, 1.5, 0.05], [-0.28, 1.86, 0.05]); set(3, [-0.28, 1.86, 0.05], [0.28, 1.86, 0.05]); set(4, [0.28, 1.86, 0.05], [0.4, 1.5, 0.05])
        return
      }
      const drum = ctx.cfg.parts.drum, [dx, dy] = K.positionOf(ctx.cfg, 'drum'), top = ctx.cfg.parts.topwheel.at, r = ctx.cfg.parts.topwheel.r
      set(0, [dx, dy + drum.r, 0.02], [top[0] - r * 0.25, top[1] + r * 0.95, 0.02])
      set(1, [top[0] + r, top[1], 0.02], [x + (key === 'crane' ? 0 : -0.01), y + (key === 'crane' ? 0.1 : 0.6), 0.02])
      if (key === 'pulley' && l.strands > 1) {
        set(2, [x + 0.13, y + 0.6, 0.02], [x + 0.13, 2.0, 0.02])
        if (l.strands === 4) { set(3, [x - 0.33, y + 0.6, 0.02], [x - 0.33, 2.0, 0.02]); set(4, [x + 0.33, y + 0.6, 0.02], [x + 0.33, 2.0, 0.02]) }
      }
    }
  },
  counter(g, p, ctx) {
    const lift = ctx.cfg.machine.key === 'traction', inner = node(g)
    for (let i = 0; i < p.blocks; i++) {
      if (lift) rbox(inner, 0, -0.34 + i * 0.13, 0, 0.42, 0.115, 0.34, i % 2 ? C.dark : 0x66788f, 0.02, STEEL)
      else rbox(inner, (i % 2) * 0.36 - 0.18, Math.floor(i / 2) * 0.27, 0.02, 0.33, 0.25, 0.44, i % 2 ? C.dark : 0x66788f, 0.03, STEEL)
    }
    if (lift) { rbox(inner, 0, 0.42, 0, 0.52, 0.07, 0.38, C.gold, 0.02); for (const s of [-1, 1]) box(inner, s * 0.23, 0.02, 0, 0.04, 0.86, 0.06, C.gold) }
    A.bake(inner)
    const cabin = ctx.cfg.parts.cabin
    return s => {
      if (lift) {
        const y = 0.3 - (cabin ? K.loadHeight(ctx.cfg, 'cabin', s.theta) : 0) - (s.drift || 0)
        inner.position.set(0.55, y, 0); ctx.state.counterY = y
      } else inner.position.set(-ctx.cfg.machine.arm, 2.14, 0)
    }
  },
  band(g, p, ctx) {
    const a = ctx.cfg.parts[p.a], b = ctx.cfg.parts[p.b]
    const pa = K.positionOf(ctx.cfg, p.a), pb = K.positionOf(ctx.cfg, p.b)
    const r = wrapRadius(a), chain = !!a.sprocket, path = loopPath(pa, pb, r + (chain ? 0.01 : 0.035))
    const count = Math.round(path.total / (chain ? 0.15 : 0.12)), pitch = path.total / count
    const geo = chain ? new T.TorusGeometry(0.066, 0.022, 6, 12) : new RoundedBox(pitch * 0.98, 0.065, 0.42)
    const material = A.mat(chain ? 0xaebdcb : 0x39465a, chain ? STEEL : { rough: 0.85 })
    // The SVG renderer cannot draw instances, so it gets one mesh per link.
    const links = A.quality.flat ? Array.from({ length: count }, () => A.add(g, geo, material)) : null
    const mesh = links ? null : new T.InstancedMesh(geo, material, count)
    if (mesh) { mesh.castShadow = true; mesh.frustumCulled = false; g.add(mesh) }
    const o = new T.Object3D(), col = new T.Color()
    for (let i = 0; mesh && i < count; i++) mesh.setColorAt(i, col.set(chain ? 0xffffff : i % 5 ? 0xffffff : 0xffc86a))
    return s => {
      const d = s.travel ?? Math.abs(K.ratioOf(ctx.cfg, p.a) || 0) * s.theta * r
      for (let i = 0; i < count; i++) {
        const [x, y, ang] = path.at(i * pitch + d)
        o.position.set(x, y, 0.02)
        o.rotation.set(chain && i % 2 ? P / 2.6 : 0, 0, ang)
        if (chain) o.scale.set(1.35, 1, 1)
        if (links) { links[i].position.copy(o.position); links[i].rotation.copy(o.rotation); links[i].scale.copy(o.scale) }
        else { o.updateMatrix(); mesh.setMatrixAt(i, o.matrix) }
      }
      if (mesh) mesh.instanceMatrix.needsUpdate = true
    }
  },
  towed(g, p, ctx) {
    const chainLift = p.id === 'cart', band = ctx.cfg.parts[p.on]
    const pa = K.positionOf(ctx.cfg, band.a), pb = K.positionOf(ctx.cfg, band.b)
    const r = wrapRadius(ctx.cfg.parts[band.a])
    const items = Array.from({ length: chainLift ? 1 : 3 }, () => node(g))
    for (const item of items) {
      if (chainLift) {
        rbox(item, 0, 0.34, 0.22, 0.95, 0.38, 0.46, C.red, 0.13)
        rbox(item, 0, 0.22, 0.22, 0.99, 0.1, 0.5, C.gold, 0.03)
        const face = animalFace(item, false, 0.68); face.position.set(0.05, 0.69, 0.25)
        for (const s of [-1, 1]) { disc(item, s * 0.3, 0.13, 0.47, 0.13, 0.08, C.navy); disc(item, s * 0.3, 0.13, 0.52, 0.055, 0.03, C.gold) }
      } else {
        cone(item, 0, 0.27, 0.02, 0.2, 0.5, 0xe79a3c).rotation.z = P
        torus(item, 0, 0.5, 0.02, 0.2, 0.035, 0xffc56d).rotation.x = P / 2
        const scoop = node(item, 0, 0.66, 0.02)
        sph(scoop, 0, 0, 0, 0.22, C.pink); for (let i = 0; i < 5; i++) sph(scoop, 0.15 * Math.cos(i * 1.3), 0.14, 0.15 * Math.sin(i * 1.3), 0.028, [C.gold, C.teal, C.purple][i % 3])
        scoop.userData.dynamic = true
        item.userData.scoop = scoop
      }
      A.bake(item)
    }
    const ux = pb[0] - pa[0], uy = pb[1] - pa[1], L = Math.hypot(ux, uy), angle = Math.atan2(uy, ux)
    return s => {
      const d = s.travel ?? Math.abs(K.ratioOf(ctx.cfg, band.a) || 0) * s.theta * r
      items.forEach((item, i) => {
        if (chainLift) {
          // The car is carried up the top run; without the catch it sags back when the motor rests.
          const u = Math.min(1, ((d % (L + 0.9)) + (L + 0.9)) % (L + 0.9) / L)
          const back = ctx.cfg.have.has('dog') ? 0 : s.drift || 0
          const v = Math.max(0, Math.min(1, u - back))
          item.position.set(pa[0] + ux * v - Math.sin(angle) * r, pa[1] + uy * v + Math.cos(angle) * r, 0)
          item.rotation.z = angle
        } else {
          const span = 4.2, x = ((((d + i * 1.4 + span / 2) % span) + span) % span) - span / 2
          item.position.set(x * 0.92, pa[1] + r + 0.05, 0)
          const scoop = item.userData.scoop
          // With no sensor the scoop misses: it lands on the belt beside the cone.
          if (ctx.cfg.have.has('sensor')) { scoop.visible = x >= -0.02; scoop.position.set(0, 0.66, 0.02) }
          else { scoop.visible = x >= -0.02; scoop.position.set(0.38, 0.18, 0.02) }
        }
      })
    }
  },
  ratchet(g, p, ctx) {
    const pivot = node(g, 0.45, 0.62, 0.2)
    disc(pivot, 0, 0, 0, 0.1, 0.12, C.dark, STEEL)
    const arm = rbox(pivot, -0.22, -0.1, 0, 0.55, 0.11, 0.1, C.gold, 0.04, STEEL); arm.rotation.z = 0.45
    cone(pivot, -0.47, -0.22, 0, 0.09, 0.2, C.red).rotation.z = P * 0.8
    return s => (pivot.rotation.z = 0.14 * Math.max(0, Math.sin(s.theta * 5)))
  },
  sensor(g, p, ctx) {
    rbox(g, 0.62, -0.05, 0.4, 0.1, 1.05, 0.1, C.steel, 0.03, STEEL)
    rbox(g, 0.54, 0.47, 0.4, 0.3, 0.2, 0.2, C.navy, 0.05)
    const lamp = A.add(g, new T.SphereGeometry(0.075, 16, 12), new T.MeshStandardMaterial({ color: 0x46e07a, emissive: 0x46e07a, emissiveIntensity: 0.2 }), 0.56, 0.64, 0.42)
    disc(g, 0.4, 0.47, 0.51, 0.05, 0.03, 0x8ff0ff, { glow: 1 })
    return s => (lamp.material.emissiveIntensity = s.sensing ? 1.8 : 0.15)
  },
  pin(g, p, ctx) {
    const inner = node(g)
    disc(inner, 0, 0, p.id === 'pinB' ? 0.34 : 0.22, 0.095, 0.22, p.id === 'pinB' ? C.blue : C.red, STEEL)
    disc(inner, 0, 0, p.id === 'pinB' ? 0.47 : 0.35, 0.05, 0.05, C.gold, STEEL, 6)
    A.bake(inner)
    return s => { const [x, y] = K.pinPoint(ctx.cfg, p.id, s.theta); inner.position.set(x, y, p.id === 'pin' ? 0.02 : 0); ctx.state[p.id] = [x, y] }
  },
  leg(g, p, ctx) {
    const near = p.id === 'legB', z = near ? 0.62 : -0.02, hipX = near ? 0.3 : -0.45, hipY = -0.55
    const col = near ? 0x2fd0ae : 0x118c7c
    const thigh = strut(g, [0, 0, 0], [0, -1, 0], 0.27, col), shin = strut(g, [0, 0, 0], [0, -1, 0], 0.2, col)
    const link = strut(g, [0, 0, 0], [0, -1, 0], 0.07, C.steel, STEEL)
    const hip = node(g, hipX, hipY, z); disc(hip, 0, 0, 0.1, 0.19, 0.14, C.gold, STEEL)
    const knee = node(g); sph(knee, 0, 0, 0, 0.14, C.gold, STEEL)
    const foot = node(g)
    rbox(foot, 0.12, -0.02, 0, 0.56, 0.2, 0.34, col, 0.09)
    for (let i = -1; i <= 1; i++) sph(foot, 0.4, -0.05, i * 0.11, 0.07, C.cream)
    rbox(foot, 0.12, -0.14, 0, 0.6, 0.07, 0.36, C.navy, 0.03)
    A.bake(foot); A.bake(hip); A.bake(knee)
    const [gx, gy] = K.positionOf(ctx.cfg, 'leggear'), a = 0.78, b = 0.84
    return s => {
      const [px, py] = K.pinPoint(ctx.cfg, p.pin, s.theta)
      const fx = hipX + (px - gx) * 1.25, fy = -1.82 + Math.max(0, py - gy) * 0.85
      const dx = fx - hipX, dy = fy - hipY, d = Math.min(a + b - 0.01, Math.hypot(dx, dy)), base = Math.atan2(dy, dx)
      const bend = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))))
      const kx = hipX + a * Math.cos(base + bend), ky = hipY + a * Math.sin(base + bend)
      thigh.set([hipX, hipY, z], [kx, ky, z]); shin.set([kx, ky, z], [fx, fy, z])
      link.set([px, py, near ? 0.45 : 0.3], [kx, ky, z + 0.12])
      knee.position.set(kx, ky, z + 0.05); foot.position.set(fx, fy, z)
    }
  },
  flywheel(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, -0.16)
    const spin = node(g)
    torus(spin, 0, 0, 0, p.r, 0.11, C.red, { metal: 0.35, rough: 0.35 })
    for (let i = 0; i < 4; i++) { const b = rbox(spin, 0, 0, 0, 0.12, p.r * 1.95, 0.09, C.red, 0.03); b.rotation.z = (i * P) / 4 }
    disc(spin, 0, 0, 0.05, 0.22, 0.16, C.gold, STEEL)
    disc(spin, 0, p.r, 0.1, 0.06, 0.04, C.white)
    A.bake(spin)
    return s => (spin.rotation.z = K.angleOf(ctx.cfg, p.id, s.theta))
  },
  slider(g, p, ctx) {
    const inner = node(g)
    disc(inner, 0, 0, 0.05, 0.13, 0.3, C.gold, STEEL)
    rbox(inner, -0.38, 0, 0, 0.76, 0.1, 0.1, C.steel, 0.03, STEEL)
    const head = cyl(inner, -0.86, 0, 0, 0.36, 0.36, 0.22, C.orange, STEEL); head.rotation.z = P / 2
    A.bake(inner)
    const shell = cyl(g, -1.45, 0, 0, 0.42, 0.42, 1.5, 0x9fd8ff, { opacity: 0.24, rough: 0.1, side: T.DoubleSide }); shell.rotation.z = P / 2
    for (const x of [-2.2, -0.72]) { const rim = torus(g, x, 0, 0, 0.43, 0.06, C.dark, STEEL); rim.rotation.y = P / 2 }
    disc(g, -2.2, 0, 0, 0.02, 0.02, C.dark)
    const steam = [0, 1].map(i => { const m = sph(g, i ? -0.9 : -2.0, 0, 0.1, 0.2, 0xffffff, { opacity: 0.6, glow: 0.4 }); m.userData.dynamic = true; return m })
    return s => {
      const x = K.sliderX(ctx.cfg, p.id, s.theta); inner.position.set(x, 0, 0)
      const moving = K.ratioOf(ctx.cfg, 'flywheel') !== null && ctx.cfg.have.has(p.rod)
      const q = Math.sin(K.angleOf(ctx.cfg, 'flywheel', s.theta))
      const good = !ctx.cfg.parts.valve || ctx.cfg.parts.valve.phase !== 0
      steam[0].visible = moving && q > 0.15; steam[1].visible = moving && q < -0.15
      steam.forEach(m => m.scale.setScalar((good ? 1 : 0.45) * (0.5 + Math.abs(q))))
    }
  },
  rod(g, p, ctx) {
    const bar = strut(g, [0, 0, 0], [1, 0, 0], 0.13, C.gold, STEEL)
    const ends = [0, 1].map(() => { const n = node(g); torus(n, 0, 0, 0, 0.12, 0.045, C.navy); return n })
    return s => {
      const [px, py] = K.pinPoint(ctx.cfg, p.from, s.theta), x = K.sliderX(ctx.cfg, p.to, s.theta)
      const [, cy] = K.positionOf(ctx.cfg, 'flywheel')
      bar.set([x, cy, 0.22], [px, py, 0.22]); ends[0].position.set(x, cy, 0.25); ends[1].position.set(px, py, 0.25)
    }
  },
  valve(g, p, ctx) {
    const inner = node(g)
    rbox(inner, 0, 0, 0, 0.56, 0.24, 0.34, C.purple, 0.07)
    A.bake(inner)
    rbox(g, -1.45, 0.62, -0.04, 1.3, 0.1, 0.4, C.dark, 0.03, STEEL)
    const link = strut(g, [0, 0, 0], [1, 0, 0], 0.05, C.steel, STEEL)
    return s => {
      const [x, y] = K.positionOf(ctx.cfg, 'flywheel')
      const a = K.angleOf(ctx.cfg, 'flywheel', s.theta) + p.phase
      const vx = -1.45 + p.r * 2.2 * Math.cos(a)
      inner.position.set(vx, 0.8, 0)
      link.set([vx + 0.28, 0.8, 0], [x + p.r * Math.cos(a), y + p.r * Math.sin(a), 0.08])
    }
  },
  screw(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, 'motor')
    const spin = node(g, x, y - 1.2, 0.02)
    cyl(spin, 0, 0, 0, 0.11, 0.11, p.length, C.steel, STEEL)
    const pts = [], turns = p.length / Math.max(0.085, p.lead)
    for (let i = 0; i <= turns * 14; i++) { const a = (i / 14) * Q; pts.push([0.125 * Math.cos(a), -p.length / 2 + (i / 14) * Math.max(0.085, p.lead), 0.125 * Math.sin(a)]) }
    tube(spin, pts, Math.min(0.032, p.lead * 0.28), C.gold, STEEL)
    A.bake(spin)
    return s => (spin.rotation.y = K.angleOf(ctx.cfg, p.id, s.theta))
  },
  nut(g, p, ctx) {
    const inner = node(g)
    rbox(inner, 0, 0, 0.02, 0.5, 0.28, 0.42, C.red, 0.06)
    disc(inner, 0.2, 0, 0.26, 0.055, 0.05, C.gold, STEEL, 6)
    A.bake(inner)
    return s => {
      const [x] = K.positionOf(ctx.cfg, 'motor')
      const travel = ctx.cfg.have.has(p.on) ? Math.min(1.85, Math.abs(K.screwTravel(ctx.cfg, p.on, s.theta))) : 0
      inner.position.set(x, 1.0 - travel, 0); ctx.state.nutY = 1.0 - travel
    }
  },
  strut(g, p, ctx) {
    const pivot = [0.85, 1.45]
    const leg = strut(g, [0, 0, 0], [0, -1, 0], 0.17, C.steel, STEEL), link = strut(g, [0, 0, 0], [1, 0, 0], 0.08, C.dark, STEEL)
    return s => {
      const fold = ((1.0 - (ctx.state.nutY ?? 1.0)) / 1.85) * 1.5
      const end = [pivot[0] + 2.3 * Math.sin(fold), pivot[1] - 2.3 * Math.cos(fold)]
      leg.set([pivot[0], pivot[1], 0.1], [end[0], end[1], 0.1])
      link.set([-0.5, ctx.state.nutY ?? 1.0, 0.2], [pivot[0] + 0.95 * Math.sin(fold), pivot[1] - 0.95 * Math.cos(fold), 0.2])
      ctx.state.wheelAt = end
    }
  },
  tyre(g, p, ctx) {
    const inner = node(g), spin = node(inner)
    tyre(spin, 0.42, C.blue); A.bake(spin)
    return s => { const at = ctx.state.wheelAt || [0.85, -0.85]; inner.position.set(at[0], at[1], 0.34) }
  },
  pulley(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, 0)
    const spin = node(g)
    pulleyWheel(spin, p.r, p.drive?.type === 'shaft' ? C.orange : C.blue, 0.44)
    A.bake(spin)
    return s => (spin.rotation.z = -(s.travel != null ? s.travel / p.r : K.angleOf(ctx.cfg, p.id, s.theta)))
  },
  worm(g, p, ctx) {
    const [, y] = K.positionOf(ctx.cfg, 'motor')
    const spin = node(g, -0.15, y, 0)
    const core = cyl(spin, 0, 0, 0, 0.09, 0.09, 2.6, C.steel, STEEL); core.rotation.z = P / 2
    const pts = []
    for (let i = 0; i <= 8 * 16; i++) { const a = (i / 16) * Q; pts.push([-0.8 + (i / 16) * 0.251, 0.13 * Math.cos(a), 0.13 * Math.sin(a)]) }
    tube(spin, pts, 0.045, C.orange, STEEL)
    A.bake(spin)
    disc(g, -1.75, y, -0.02, 0.2, 0.2, C.gold, STEEL)
    return s => (spin.rotation.x = K.angleOf(ctx.cfg, 'motor', s.theta))
  },
  dish(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, p.id); g.position.set(x, y, 0.34)
    const spin = node(g)
    const pts = []
    for (let i = 0; i <= 12; i++) { const r = (i / 12) * 1.05; pts.push(new T.Vector2(r, 0.34 * r * r)) }
    const bowl = A.add(spin, new T.LatheGeometry(pts, A.quality.low ? 20 : 44), C.white, 0, 0.35, 0, { side: T.DoubleSide, metal: 0.25, rough: 0.35 })
    bowl.rotation.x = 0.5
    const rim = torus(bowl, 0, 0.375, 0, 1.05, 0.035, C.red); rim.rotation.x = P / 2
    for (const s of [-1, 1]) { const a = strut(spin, [s * 0.75, 0.6, 0.1], [0, 1.22, 0.35], 0.035, C.dark); a.userData.dynamic = false }
    sph(spin, 0, 1.24, 0.36, 0.09, C.red, { glow: 0.5 })
    rbox(spin, 0, 0.18, -0.04, 0.2, 0.42, 0.18, C.dark, 0.05, STEEL)
    A.bake(spin)
    return s => (spin.rotation.z = K.angleOf(ctx.cfg, p.id, s.theta) - 0.5)
  },
  brake(g, p, ctx) {
    for (const s of [-1, 1]) {
      const pad = torus(g, 0, 1.5, 0.16, 0.47, 0.065, C.red, { rough: 0.7 }, P / 2.3)
      pad.rotation.z = s > 0 ? -P / 4.6 : P - P / 4.6
      rbox(g, s * 0.68, 1.5, 0.16, 0.3, 0.12, 0.14, C.dark, 0.04, STEEL)
    }
  },
  pivots(g, p, ctx) {
    const [x, y] = K.positionOf(ctx.cfg, 'rim')
    const spin = node(g, x, y, 0.32)
    for (let i = 0; i < 6; i++) { const a = (i * Q) / 6; disc(spin, 1.62 * Math.cos(a), 1.62 * Math.sin(a), 0, 0.085, 0.34, C.gold, STEEL) }
    A.bake(spin)
    return s => (spin.rotation.z = K.angleOf(ctx.cfg, 'rim', s.theta))
  },
  cabins(g, p, ctx) {
    const cols = [C.red, C.gold, C.teal, C.purple, C.pink, C.blue]
    const items = cols.map((col, i) => {
      const n = node(g)
      rbox(n, 0, -0.07, 0, 0.06, 0.2, 0.06, C.steel, 0.02)
      rbox(n, 0, -0.37, 0, 0.56, 0.3, 0.38, col, 0.11)
      rbox(n, 0, -0.14, 0, 0.62, 0.08, 0.42, col, 0.04)
      box(n, 0, -0.33, 0.2, 0.5, 0.03, 0.01, C.white)
      const riders = node(n, 0, -0.2, 0.08)
      const f = animalFace(riders, i % 2 === 1, 0.34)
      A.bake(f)
      riders.userData.dynamic = true
      n.userData.riders = riders
      return n
    })
    return s => {
      const [x, y] = K.positionOf(ctx.cfg, 'rim'), rot = K.angleOf(ctx.cfg, 'rim', s.theta) + (s.tilt || 0)
      items.forEach((n, i) => {
        const a = rot + (i * Q) / 6
        n.position.set(x + 1.62 * Math.cos(a), y + 1.62 * Math.sin(a), 0.54)
        n.rotation.z = p.free ? 0 : K.angleOf(ctx.cfg, 'rim', s.theta) + 0.02
        const w = s.riders ? s.riders[i] : null
        n.userData.riders.visible = w == null || w > 0
        n.userData.riders.scale.setScalar(w === 2 ? 1.5 : 1)
      })
    }
  },
}
function rimGear(g, p, ctx) {
  const spin = node(g), r = K.pitch(p.t)
  for (let i = 0; i < p.t; i++) { const a = (i * Q) / p.t; const t = rbox(spin, (r + 0.01) * Math.cos(a), (r + 0.01) * Math.sin(a), 0, 0.15, 0.13, 0.18, C.orange, 0.03); t.rotation.z = a }
  torus(spin, 0, 0, 0, r - 0.11, 0.075, C.red, { metal: 0.3, rough: 0.35 })
  torus(spin, 0, 0, 0.14, r * 0.72, 0.035, C.gold, STEEL)
  for (let i = 0; i < 12; i++) { const b = rbox(spin, 0, 0, 0.02, 0.05, (r - 0.14) * 2, 0.05, C.white, 0.015); b.rotation.z = (i * P) / 12 }
  for (let i = 0; i < 24; i++) { const a = (i * Q) / 24; sph(spin, r * 0.72 * Math.cos(a), r * 0.72 * Math.sin(a), 0.19, 0.038, i % 2 ? C.gold : 0xfff1c4, { glow: 0.9 }) }
  disc(spin, 0, 0, 0.1, 0.26, 0.2, C.purple)
  disc(spin, 0, 0, 0.23, 0.11, 0.08, C.gold, STEEL, 6)
  A.bake(spin)
  return s => (spin.rotation.z = K.angleOf(ctx.cfg, p.id, s.theta) + (s.tilt || 0))
}
function RoundedBox(w, h, d) { return new T.BoxGeometry(w, h, d) }

// Order matters: some parts read where another part has just moved to.
const ORDER = { motor: 1, slider: 2, pin: 2, load: 2, counter: 2, nut: 2, strut: 3, tyre: 4, rope: 5 }

export class MachineView {
  constructor(machine) {
    this.machine = machine
    this.root = new T.Group()
    this.root.userData.dynamic = true
    this.parts = {}
    this.state = {}
    this.cfg = K.configure(machine)
    this.spread = 0
  }
  // Draw every part named in cfg.have.
  build(cfg = this.cfg) {
    this.cfg = cfg
    A.dispose(this.root)
    this.parts = {}
    this.state = {}
    for (const p of this.machine.parts) if (cfg.have.has(p.id)) this.addPart(p.id)
    this.explode(this.spread)
    return this
  }
  addPart(id, into = this.root, cfg = this.cfg) {
    const p = cfg.parts[id], g = new T.Group()
    g.userData.part = id
    into.add(g)
    const ctx = { cfg, state: this.state }
    const update = BUILD[p.kind]?.(g, p, ctx)
    const entry = { group: g, update, order: ORDER[p.kind] || 2.5, home: g.position.clone() }
    if (into === this.root) this.parts[id] = entry
    return entry
  }
  // A see-through copy of a part showing where it belongs.
  ghost(id, color = 0x2fd4ff) {
    const full = K.configure(this.machine, { overrides: {} })
    full.parts = this.cfg.parts
    const holder = new T.Group(), state = this.state
    this.state = {}
    for (const p of this.machine.parts) if (p.id !== id) { /* prime shared positions */ const tmp = new T.Group(); BUILD[p.kind]?.(tmp, full.parts[p.id], { cfg: full, state: this.state })?.({ theta: 0, time: 0 }); A.dispose(tmp) }
    const entry = this.addPart(id, holder, full)
    entry.update?.({ theta: 0, time: 0 })
    this.state = state
    const m = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.38, depthWrite: false })
    holder.traverse(o => { if (o.isMesh) { if (!o.material.userData?.shared) o.material.dispose(); o.material = m; o.castShadow = o.receiveShadow = false; o.renderOrder = 3 } })
    holder.userData.material = m
    return holder
  }
  update(s) {
    s.theta = K.sweep(this.machine, s.theta)
    Object.values(this.parts).sort((a, b) => a.order - b.order).forEach(e => e.update?.(s))
  }
  center(id, target = new T.Vector3()) {
    const holder = this.parts[id]?.group
    const box3 = new T.Box3()
    if (holder) box3.setFromObject(holder)
    else { const g = this.ghost(id); box3.setFromObject(g); A.dispose(g) }
    return box3.getCenter(target)
  }
  explode(amount) {
    this.spread = amount
    this.machine.parts.forEach((p, i) => {
      const e = this.parts[p.id]
      if (e) e.group.position.z = e.home.z + (p.id === 'frame' ? 0 : amount * (0.5 + i * 0.55))
    })
  }
  highlight(id, color = 0x7a5a00) {
    for (const [key, e] of Object.entries(this.parts)) {
      e.group.traverse(o => {
        if (!o.isMesh || !o.material.emissive) return
        if (key === id) {
          if (!o.userData.plain) { o.userData.plain = o.material; o.material = o.material.clone(); o.material.userData = {}; o.material.emissive.setHex(color); o.material.emissiveIntensity = 0.75 }
        } else if (o.userData.plain) { o.material.dispose(); o.material = o.userData.plain; delete o.userData.plain }
      })
    }
  }
}
