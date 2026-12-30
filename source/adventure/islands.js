// The thirteen islands: terrain, planting and landmarks. Each landmark is original and built in code.
import * as T from 'three'
import * as A from './art.js'

const { P, Q, box, rbox, cyl, disc, sph, egg, cone, torus, capsule, tube, node, strut, tree, rock, flower, texture, rng, star } = A

// sky top/horizon, sea deep/shallow, ground colours, planting
export const THEMES = [
  { sky: [0x4fb4f0, 0xd8f3ff], sea: [0x1f8fc4, 0x6fe3cf], grass: 0x7cc84a, high: 0x57a83c, sand: 0xf6d99a, cliff: 0xb9784a, trees: ['bamboo', 'bamboo', 'round'], flowers: [0xffffff, 0xffd23f] },
  { sky: [0x63bdf7, 0xfff1dc], sea: [0x2a93cf, 0x7ce7d6], grass: 0x93d455, high: 0x74bf45, sand: 0xffe0a6, cliff: 0xc08a58, trees: ['blossom', 'blossom', 'round'], flowers: [0xff7ea6, 0xffd23f, 0xb48cff, 0xffffff] },
  { sky: [0x55a9ee, 0xe3f2ff], sea: [0x1a78bd, 0x54d3d8], grass: 0x9ad06a, high: 0x7fb955, sand: 0xf4d3a0, cliff: 0x8e7bb8, trees: ['round', 'pine'], flowers: [0xb48cff, 0xffffff] },
  { sky: [0x38b0f2, 0xcff3ff], sea: [0x0f8fc9, 0x58e6d8], grass: 0x8fd154, high: 0x6fbd45, sand: 0xffe4a3, cliff: 0xd0894f, trees: ['palm', 'palm', 'round'], flowers: [0xff5f6d, 0xffc43d] },
  { sky: [0x4db6e8, 0xe9fbe0], sea: [0x14869f, 0x55d9bd], grass: 0x66bd45, high: 0x3f9a3a, sand: 0xeccb8c, cliff: 0x8d5f3e, trees: ['palm', 'fern', 'fern', 'round'], flowers: [0xff8a2a, 0xff5f8a] },
  { sky: [0x6bb6ee, 0xeef6fb], sea: [0x2378b0, 0x6fcfd8], grass: 0x8cc267, high: 0x74a958, sand: 0xe9d3a8, cliff: 0x8f8f98, trees: ['round', 'pine'], flowers: [0xffd23f] },
  { sky: [0x3f9ff0, 0xd9efff], sea: [0x166fb5, 0x67cfe6], grass: 0x88cc5a, high: 0x6cb64c, sand: 0xf3dcae, cliff: 0x9fa9b5, trees: ['round'], flowers: [0xffffff, 0xff7ea6] },
  { sky: [0x8fc6ff, 0xffe8f2], sea: [0x4ba6d8, 0xa6f0e4], grass: 0xffc4d9, high: 0xff9fc0, sand: 0xfff0c9, cliff: 0xa86b4a, trees: ['lolly', 'lolly', 'blossom'], flowers: [0xffffff, 0x58d1c9, 0xffc43d] },
  { sky: [0x6aa9e0, 0xffe9c4], sea: [0x1f7fa8, 0x6ed0c4], grass: 0xc9c24e, high: 0xa9a93f, sand: 0xedc98b, cliff: 0xa0603c, trees: ['autumn', 'autumn', 'pine'], flowers: [0xf08a24, 0xffd23f] },
  { sky: [0x57aef0, 0xfdeed0], sea: [0x1b80b8, 0x66d8d0], grass: 0xeecb74, high: 0xdcb259, sand: 0xffe3a0, cliff: 0xc07a42, trees: ['cactus', 'cactus', 'palm'], flowers: [0xff7a45] },
  { sky: [0x3b4fa8, 0xc9b8ff], sea: [0x35479c, 0x7fc8f0], grass: 0x9ba9d8, high: 0x808fc4, sand: 0xd9d2f2, cliff: 0x5f5a8c, trees: ['crystal', 'crystal', 'snowpine'], flowers: [0x8fe8ff, 0xc6a4ff] },
  { sky: [0x4c9fe6, 0xeaf7ff], sea: [0x1d6fa8, 0x86dbe6], grass: 0xeef7ff, high: 0xd8eafa, sand: 0xdfeaf2, cliff: 0x7f97ad, trees: ['snowpine', 'snowpine', 'pine'], flowers: [0x7fb4ff] },
  { sky: [0x5a6fd0, 0xffcfa8], sea: [0x3c5cb0, 0x8fd6e0], grass: 0x6fbf6a, high: 0x58a85a, sand: 0xffd59c, cliff: 0xa66a6a, trees: ['blossom', 'round', 'lolly'], flowers: [0xffd23f, 0xff7ea6] },
]

// Height of the ground: flat where you walk, then a beach down into the sea.
export function terrain(parent, theme, R, seed, detail) {
  const rings = detail ? 22 : 9, seg = detail ? 96 : 36, r = rng(seed + 1)
  const wob = Array.from({ length: 3 }, () => r() * Q)
  const edge = a => R * (1 + 0.075 * Math.sin(3 * a + wob[0]) + 0.05 * Math.sin(5 * a + wob[1]) + 0.025 * Math.sin(11 * a + wob[2]))
  const profile = [ // [fraction of radius, height, colour]
    [0, 0, 'grass'], [0.45, 0, 'grass'], [0.7, 0, 'high'], [0.8, 0, 'grass'], [0.855, -0.02, 'grass'], [0.875, -0.2, 'cliff'],
    [0.9, -0.34, 'sand'], [0.97, -0.48, 'sand'], [1.03, -0.68, 'sand'], [1.12, -1.4, 'cliff'], [1.14, -2.6, 'cliff'],
  ]
  const at = f => {
    let i = 1
    while (i < profile.length - 1 && profile[i][0] < f) i++
    const [f0, h0] = profile[i - 1], [f1, h1, c1] = profile[i]
    const u = Math.max(0, Math.min(1, (f - f0) / (f1 - f0 || 1)))
    return [h0 + (h1 - h0) * u, c1]
  }
  const fr = []
  for (let i = 0; i < profile.length - 1; i++) {
    const a = profile[i][0], b = profile[i + 1][0], n = Math.max(1, Math.round((b - a) * (i < 4 ? rings * 0.6 : rings * 2)))
    for (let k = 0; k < n; k++) fr.push(a + ((b - a) * k) / n)
  }
  fr.push(1.14)
  const pos = [], col = [], uv = [], idx = [], c = new T.Color(), d = new T.Color()
  fr.forEach((f, i) => {
    for (let j = 0; j <= seg; j++) {
      const a = ((j % seg) / seg) * Q, rad = edge(a) * f
      const [h, kind] = at(f)
      pos.push(rad * Math.cos(a), h, rad * Math.sin(a))
      uv.push((rad * Math.cos(a)) / 4, (rad * Math.sin(a)) / 4)
      c.set(theme[kind])
      if (kind === 'grass' || kind === 'high') {
        const n = Math.sin(rad * 1.3 * Math.cos(a) + wob[0]) * Math.sin(rad * 1.1 * Math.sin(a) + wob[1])
        c.lerp(d.set(theme.high), Math.max(0, n) * 0.6)
      }
      col.push(c.r, c.g, c.b)
    }
  })
  const row = seg + 1
  for (let i = 0; i < fr.length - 1; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * row + j, b = a + row
      idx.push(a, a + 1, b, a + 1, b + 1, b)
    }
  const geo = new T.BufferGeometry()
  geo.setIndex(idx)
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  const tex = detail ? texture('speckle') : null
  const mesh = new T.Mesh(geo, A.mat(0xffffff, { vertex: true, rough: 0.93, tex: tex ? { map: tex.map, bump: tex.bump, strength: 0.25 } : null }))
  mesh.receiveShadow = true
  mesh.userData.dynamic = true
  parent.add(mesh)
  return { edge }
}

// ---------- landmarks. Each may push animation callbacks into `ticks`. ----------
function smoke(parent, x, y, z, ticks, color = 0xffffff, s = 1) {
  const puffs = [0, 1, 2, 3, 4].map(() => {
    const m = sph(parent, x, y, z, 0.22 * s, color, { opacity: 0.55, glow: 0.3 })
    m.userData.dynamic = true
    return m
  })
  ticks.push(t => puffs.forEach((m, i) => {
    const u = (t * 0.28 + i / 5) % 1
    m.position.set(x + Math.sin(u * 6 + i) * 0.2 * s + u * 0.5 * s, y + u * 2.1 * s, z)
    m.scale.setScalar(0.45 + u * 1.3 * (1 - u * 0.4))
    m.visible = u < 0.93
  }))
}
function mover(parent, ticks, fn) {
  const g = node(parent)
  g.userData.dynamic = true
  ticks.push(t => fn(g, t))
  return g
}
function toyCar(g, color) {
  rbox(g, 0, 0.19, 0, 0.62, 0.2, 0.36, color, 0.09)
  rbox(g, -0.05, 0.34, 0, 0.3, 0.17, 0.32, 0xbfeaff, 0.07)
  for (const x of [-0.2, 0.2]) for (const z of [-0.19, 0.19]) disc(g, x, 0.1, z, 0.1, 0.07, 0x222b3c)
}
function flagPole(g, x, y, z, color, ticks) {
  cyl(g, x, y + 0.7, z, 0.035, 0.035, 1.4, 0xf4f4ee)
  const f = mover(g, ticks, (n, t) => (n.rotation.y = Math.sin(t * 3 + x) * 0.3))
  f.position.set(x, y + 1.25, z)
  rbox(f, 0.3, 0, 0, 0.55, 0.3, 0.035, color, 0.01)
}

export const LANDMARKS = [
  (g, ticks) => { // Panda Speedway: oval track, arch, racing cars
    const pts = []
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Q; pts.push([3.0 * Math.cos(a), 0.02, 1.6 * Math.sin(a)]) }
    const road = tube(g, pts, 0.34, 0x596273, null, true)
    road.scale.y = 0.14
    for (let i = 0; i < 32; i += 2) { const a = (i / 32) * Q; box(g, 3.0 * Math.cos(a), 0.085, 1.6 * Math.sin(a), 0.14, 0.02, 0.14, 0xffffff) }
    for (const s of [-1, 1]) cyl(g, s * 0.72, 0.8, 1.6, 0.08, 0.08, 1.6, 0xf2504b)
    for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) box(g, -0.68 + i * 0.151, 1.72 - j * 0.15, 1.6, 0.15, 0.15, 0.1, (i + j) % 2 ? 0x23304a : 0xffffff)
    for (let k = 0; k < 3; k++) {
      const car = mover(g, ticks, (n, t) => {
        const a = t * (0.55 + k * 0.06) + k * 2.1
        n.position.set(3.0 * Math.cos(a), 0.05, 1.6 * Math.sin(a))
        n.rotation.y = Math.atan2(-1.6 * Math.cos(a), -3.0 * Math.sin(a))
      })
      toyCar(car, [0xf2504b, 0xffc93c, 0x2f8fe8][k])
    }
    // panda grandstand
    rbox(g, 0, 0.35, -0.1, 2.2, 0.55, 0.8, 0xffe3ad, 0.1)
    rbox(g, 0, 1.25, -0.1, 2.5, 0.16, 1.1, 0x17b0a3, 0.07)
    for (const x of [-1, 1]) cyl(g, x, 0.9, -0.5, 0.05, 0.05, 0.7, 0xffffff)
    for (let i = -1; i <= 1; i++) { sph(g, i * 0.6, 0.85, 0.0, 0.22, 0xffffff); for (const s of [-1, 1]) { sph(g, i * 0.6 + s * 0.15, 1.04, 0, 0.08, 0x23304a); sph(g, i * 0.6 + s * 0.08, 0.88, 0.2, 0.05, 0x23304a) } }
  },
  (g, ticks) => { // Bunny Meadow: windmill and giant carrots
    cyl(g, 0, 1.3, -0.4, 0.55, 0.9, 2.6, 0xfff2d8, null, 8)
    cone(g, 0, 3.0, -0.4, 0.82, 0.9, 0xf2704b, null, 8)
    rbox(g, 0, 0.45, 0.42, 0.45, 0.8, 0.14, 0x8b5a34, 0.1)
    disc(g, 0, 1.75, 0.28, 0.2, 0.08, 0x8fd8ff)
    const sails = mover(g, ticks, (n, t) => (n.rotation.z = t * 0.7))
    sails.position.set(0, 2.55, 0.5)
    for (let i = 0; i < 4; i++) {
      const arm = node(sails); arm.rotation.z = (i * P) / 2
      rbox(arm, 0, 0.9, 0, 0.08, 1.7, 0.06, 0x9a6a3e, 0.02)
      rbox(arm, 0.2, 1.05, 0, 0.36, 1.2, 0.035, 0xffffff, 0.01)
    }
    disc(sails, 0, 0, 0.06, 0.16, 0.14, 0xffc93c)
    for (const [x, z, s] of [[-2.2, 0.6, 1], [-2.7, -0.5, 1.3], [2.3, 0.4, 1.15], [2.9, -0.6, 0.85]]) {
      const c = cone(g, x, 0.55 * s, z, 0.3 * s, 1.1 * s, 0xff8a2a); c.rotation.z = P
      for (let i = -1; i <= 1; i++) { const l = egg(g, x + i * 0.14 * s, 1.3 * s, z, 0.09 * s, 0.34 * s, 0.07 * s, 0x4cb648); l.rotation.z = -i * 0.5 }
    }
  },
  (g, ticks) => { // Gift Harbour: lighthouse, parcels, dock crane
    for (let i = 0; i < 5; i++) cyl(g, -1.6, 0.3 + i * 0.6, -0.5, 0.56 - i * 0.055, 0.6 - i * 0.055, 0.6, i % 2 ? 0xf2504b : 0xffffff)
    cyl(g, -1.6, 3.35, -0.5, 0.36, 0.36, 0.4, 0x8fe3ff, { glow: 0.5 })
    cone(g, -1.6, 3.8, -0.5, 0.48, 0.5, 0x23304a)
    const beam = mover(g, ticks, (n, t) => (n.rotation.y = t * 0.9))
    beam.position.set(-1.6, 3.35, -0.5)
    const ray = A.add(beam, new T.ConeGeometry(0.5, 3.2, 16, 1, true), 0xfff3a8, 1.75, 0, 0, { opacity: 0.22, glow: 1, side: T.DoubleSide })
    ray.rotation.z = P / 2
    const gifts = [[0.6, 0.45, 0, 0.9, 0x8b68e6], [1.65, 0.32, 0.4, 0.64, 0x17b0a3], [0.95, 1.2, 0, 0.6, 0xff7ea6], [2.5, 0.42, -0.4, 0.84, 0xffa23f]]
    for (const [x, y, z, s, c] of gifts) {
      rbox(g, x, y, z, s, s, s, c, 0.08)
      rbox(g, x, y, z, s * 0.18, s * 1.02, s * 1.02, 0xffe066, 0.02)
      rbox(g, x, y, z, s * 1.02, s * 1.02, s * 0.18, 0xffe066, 0.02)
      for (const k of [-1, 1]) egg(g, x + k * s * 0.16, y + s * 0.56, z, s * 0.18, s * 0.1, s * 0.1, 0xffe066).rotation.z = k * 0.5
    }
  },
  (g, ticks) => { // Coaster Cove: looping track with a running car
    const curve = new T.CatmullRomCurve3([[-3.6, 0.5, 0.6], [-2.4, 2.9, 0], [-1.2, 1.0, -0.4], [0, 0.6, 0], [0.6, 1.9, 0.2], [0, 2.7, 0], [-0.6, 1.9, -0.2], [0.4, 0.7, -0.5], [1.7, 1.9, -0.2], [2.9, 1.2, 0.3], [3.6, 0.5, 0.9], [2, 0.35, 1.7], [-2, 0.35, 1.7]].map(p => new T.Vector3(...p)), true)
    A.add(g, new T.TubeGeometry(curve, 240, 0.075, 8, true), 0xff6a32, 0, 0, 0, { metal: 0.3, rough: 0.35 })
    for (let i = 0; i < 26; i++) { const p = curve.getPointAt(i / 26); if (p.y > 0.5 && !(Math.abs(p.x) < 0.7 && p.y > 1.2)) cyl(g, p.x, p.y / 2, p.z, 0.045, 0.06, p.y, 0x17b0a3) }
    for (let k = 0; k < 3; k++) {
      const car = mover(g, ticks, (n, t) => {
        const u = (((t * 0.085 - k * 0.028) % 1) + 1) % 1
        const p = curve.getPointAt(u), d = curve.getTangentAt(u)
        n.position.copy(p)
        n.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), d)
      })
      rbox(car, 0, 0.2, 0, 0.42, 0.24, 0.32, k ? 0x2f8fe8 : 0xf2504b, 0.09)
      sph(car, 0, 0.45, 0, 0.14, 0xffe3ad)
    }
    for (const [x, c] of [[-2.6, 0xff7ea6], [2.4, 0x2f8fe8]]) { cyl(g, x, 0.6, 2.6, 0.035, 0.035, 1.2, 0xffffff); cone(g, x, 1.3, 2.6, 0.75, 0.36, c, { flat: true }, 8) }
  },
  (g, ticks) => { // Dino Jungle: volcano, nest of eggs, a sleepy long-neck
    cyl(g, 1.7, 1.3, -1.2, 0.55, 2.2, 2.6, 0x8a6250, { flat: true }, 11)
    cyl(g, 1.7, 2.62, -1.2, 0.5, 0.5, 0.08, 0xff7b2e, { glow: 1.2 }, 11)
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; const l = capsule(g, 1.7 + 0.68 * Math.cos(a), 2.15, -1.2 + 0.68 * Math.sin(a), 0.07, 0.6, 0xff8f2e, { glow: 0.8 }); l.rotation.z = Math.cos(a) * 0.55; l.rotation.x = -Math.sin(a) * 0.55 }
    smoke(g, 1.7, 2.8, -1.2, ticks, 0xf2ece6, 1.2)
    const jade = 0x6fc46a
    egg(g, -1.8, 0.75, -0.6, 1.0, 0.65, 0.7, jade)
    for (const x of [-2.4, -1.2]) for (const z of [-1.05, -0.2]) cyl(g, x, 0.25, z, 0.17, 0.19, 0.55, jade)
    for (let i = 0; i < 5; i++) sph(g, -2.6 - i * 0.28, 0.72 - i * 0.11, -0.6, 0.3 - i * 0.048, jade)
    const neck = mover(g, ticks, (n, t) => (n.rotation.z = Math.sin(t * 0.8) * 0.09))
    neck.position.set(-1.1, 0.95, -0.5)
    for (let i = 0; i < 7; i++) sph(neck, i * 0.14, i * 0.28, 0, 0.29 - i * 0.022, jade)
    egg(neck, 1.14, 1.98, 0, 0.36, 0.24, 0.24, jade)
    for (const z of [-0.2, 0.2]) { sph(neck, 1.14, 2.06, z, 0.07, 0xffffff); sph(neck, 1.18, 2.06, z * 1.25, 0.038, 0x17233f) }
    torus(g, 0.1, 0.12, 0.9, 0.5, 0.13, 0xb98752).rotation.x = P / 2
    for (const [x, z] of [[-0.1, 0.85], [0.3, 0.95], [0.1, 0.65]]) egg(g, x, 0.36, z, 0.17, 0.23, 0.17, 0xfff0cf)
  },
  (g, ticks) => { // Motor Town: factory with sawtooth roof and a car line
    rbox(g, -0.4, 0.7, -0.7, 3.4, 1.4, 1.3, 0xf08a5b, 0.06)
    for (let i = 0; i < 4; i++) { const r = box(g, -1.7 + i * 0.86, 1.56, -0.7, 0.7, 0.5, 1.32, 0x4a6fa5); r.rotation.z = P / 4; r.scale.set(0.72, 0.72, 1) }
    for (let i = 0; i < 5; i++) rbox(g, -1.75 + i * 0.68, 0.75, -0.02, 0.42, 0.42, 0.06, 0xbfeaff, 0.03, { glow: 0.3 })
    for (const x of [1.8, 2.45]) { cyl(g, x, 1.5, -0.8, 0.2, 0.26, 3.0, 0xd9d4cc); cyl(g, x, 2.85, -0.8, 0.215, 0.215, 0.22, 0xf2504b); smoke(g, x, 3.1, -0.8, ticks, 0xffffff, 0.8) }
    rbox(g, 0, 0.06, 0.9, 6.6, 0.08, 0.95, 0x596273, 0.02)
    for (let i = -6; i <= 6; i++) box(g, i * 0.5, 0.11, 0.9, 0.24, 0.015, 0.05, 0xffffff)
    for (let k = 0; k < 3; k++) {
      const car = mover(g, ticks, (n, t) => n.position.set(((t * 0.7 + k * 2.2) % 6.4) - 3.2, 0.1, 0.9))
      toyCar(car, [0x2f8fe8, 0x46b85a, 0xffc93c][k])
    }
    torus(g, -2.7, 1.25, -0.7, 0.55, 0.16, 0xffc93c, { metal: 0.4, rough: 0.3 })
    cyl(g, -2.7, 0.4, -0.7, 0.1, 0.1, 0.8, 0x596273)
  },
  (g, ticks) => { // Cloud Airport: tower, hangar, windsock, a circling plane
    cyl(g, -2.3, 1.3, -0.8, 0.26, 0.4, 2.6, 0xf4f4ee)
    cyl(g, -2.3, 2.85, -0.8, 0.68, 0.45, 0.55, 0x8fd8ff, { glow: 0.25 }, 10)
    cyl(g, -2.3, 3.2, -0.8, 0.72, 0.72, 0.14, 0xf2504b, null, 10)
    cyl(g, -2.3, 3.6, -0.8, 0.02, 0.02, 0.7, 0x23304a)
    const hangar = A.add(g, new T.CylinderGeometry(1.05, 1.05, 1.5, 24, 1, false, -P / 2, P), 0x4a90d9, 1.6, 0.02, -1.0, { side: T.DoubleSide })
    hangar.rotation.x = -P / 2
    rbox(g, 1.6, 0.34, -0.23, 1.1, 0.68, 0.06, 0x23304a, 0.04)
    rbox(g, 0, 0.05, 1.0, 7.0, 0.07, 1.0, 0x596273, 0.02)
    for (let i = -5; i <= 5; i++) box(g, i * 0.62, 0.095, 1.0, 0.34, 0.012, 0.07, 0xffffff)
    cyl(g, 3.1, 0.6, -0.1, 0.03, 0.03, 1.2, 0xc9d6df)
    const sock = cone(g, 3.45, 1.15, -0.1, 0.17, 0.7, 0xff8a2a); sock.rotation.z = -P / 2
    const plane = mover(g, ticks, (n, t) => {
      const a = t * 0.42
      n.position.set(3.6 * Math.cos(a), 3.9 + Math.sin(a * 2) * 0.3, 2.0 * Math.sin(a) - 0.5)
      n.rotation.y = Math.atan2(-2.0 * Math.cos(a), -3.6 * Math.sin(a))
      n.rotation.x = -0.18
    })
    capsule(plane, 0, 0, 0, 0.2, 0.9, 0xffffff).rotation.z = P / 2
    rbox(plane, 0.05, 0, 0, 0.34, 0.05, 1.9, 0xf2504b, 0.02)
    rbox(plane, -0.55, 0.22, 0, 0.22, 0.4, 0.05, 0xf2504b, 0.02)
    rbox(plane, -0.55, 0.02, 0, 0.2, 0.04, 0.7, 0xf2504b, 0.02)
  },
  (g, ticks) => { // Sundae Summit: giant sundae and cone peaks
    const scoop = (x, y, z, r, c) => { sph(g, x, y, z, r, c, { rough: 0.55 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Q; sph(g, x + r * 0.9 * Math.cos(a), y - r * 0.42, z + r * 0.9 * Math.sin(a), r * 0.2, c, { rough: 0.55 }) } }
    cyl(g, 0, 0.9, -0.8, 1.15, 0.35, 1.8, 0xe8a54a, { flat: true }, 14)
    for (let i = 0; i < 4; i++) torus(g, 0, 0.4 + i * 0.4, -0.8, 0.5 + i * 0.2, 0.035, 0xc7822f).rotation.x = P / 2
    scoop(0, 2.25, -0.8, 1.05, 0xff8fb3); scoop(0, 3.35, -0.8, 0.82, 0xa9ecd2); scoop(0, 4.2, -0.8, 0.6, 0xfff0c0)
    sph(g, 0, 4.92, -0.8, 0.24, 0xe8304a, { rough: 0.2 })
    tube(g, [[0, 5.1, -0.8], [0.08, 5.35, -0.8], [0.3, 5.45, -0.8]], 0.025, 0x3f8f3a)
    for (const [x, z, s, c] of [[-2.6, 0, 1, 0x9a6a4a], [2.5, -0.2, 1.2, 0xb48cff], [3.2, 0.9, 0.7, 0xff8fb3]]) {
      const cn = cone(g, x, 0.6 * s, z, 0.42 * s, 1.2 * s, 0xe8a54a); cn.rotation.z = P
      sph(g, x, 1.35 * s, z, 0.46 * s, c)
    }
    const pop = mover(g, ticks, (n, t) => { n.position.y = 0.1 * Math.sin(t * 1.8); n.rotation.z = Math.sin(t) * 0.05 })
    capsule(pop, -1.7, 1.25, 0.8, 0.34, 0.5, 0x58d1c9)
    rbox(pop, -1.7, 0.45, 0.8, 0.12, 0.6, 0.06, 0xf4d3a0, 0.03)
  },
  (g, ticks) => { // Steam Valley: circular railway, tunnel hill, running train
    for (const r of [2.75, 3.15]) torus(g, 0, 0.1, 0, r, 0.035, 0x6d7787, { metal: 0.6, rough: 0.35 }).rotation.x = P / 2
    for (let i = 0; i < 44; i++) { const a = (i / 44) * Q; const s = box(g, 2.95 * Math.cos(a), 0.05, 2.95 * Math.sin(a), 0.6, 0.06, 0.14, 0x8c5138); s.rotation.y = -a }
    const hill = sph(g, -0.6, 0, -2.6, 1.7, 0x9a8a5a, { flat: true }); hill.scale.set(1.15, 1, 0.8)
    for (let i = 0; i < 4; i++) tree(g, 'autumn', -1.5 + i * 0.65, 1.15 + 0.25 * Math.sin(i * 2), -2.7, 0.55, i)
    rbox(g, 0, 0.5, 0, 1.5, 0.95, 1.1, 0xf08a5b, 0.06)
    const roof = cone(g, 0, 1.35, 0, 1.2, 0.75, 0x4a6fa5, { flat: true }, 4); roof.rotation.y = P / 4
    disc(g, 0, 0.72, 0.57, 0.2, 0.05, 0xffffff)
    for (let k = 0; k < 3; k++) {
      const car = mover(g, ticks, (n, t) => {
        const a = t * 0.45 - k * 0.33
        n.position.set(2.95 * Math.cos(a), 0.12, 2.95 * Math.sin(a))
        n.rotation.y = -a - P / 2
      })
      if (k === 0) {
        const b = cyl(car, 0.1, 0.37, 0, 0.21, 0.21, 0.55, 0x17b0a3); b.rotation.z = P / 2
        rbox(car, -0.28, 0.45, 0, 0.34, 0.52, 0.46, 0x2f6fd0, 0.05)
        cyl(car, 0.27, 0.68, 0, 0.1, 0.06, 0.24, 0x23304a)
        for (let i = 0; i < 3; i++) sph(car, -0.1 - i * 0.3, 1.0 + i * 0.16, 0, 0.11 + i * 0.04, 0xffffff, { opacity: 0.6, glow: 0.3 })
      } else rbox(car, 0, 0.38, 0, 0.7, 0.4, 0.44, k === 1 ? 0xf2504b : 0xffc93c, 0.08)
      rbox(car, 0, 0.16, 0, 0.8, 0.1, 0.42, 0x23304a, 0.03)
      for (const x of [-0.24, 0.24]) for (const z of [-0.21, 0.21]) disc(car, x, 0.1, z, 0.1, 0.05, 0x23304a)
    }
  },
  (g, ticks) => { // Builder's Bay: working tower crane, frame of a building, containers
    for (let i = 0; i < 3; i++) { for (const x of [0.7, 2.1]) for (const z of [-1.4, -0.4]) box(g, x, 0.45 + i * 0.85, z, 0.11, 0.85, 0.11, 0xf2704b); rbox(g, 1.4, 0.9 + i * 0.85, -0.9, 1.6, 0.11, 1.2, 0xd9d4cc, 0.02) }
    for (let i = 0; i < 9; i++) { box(g, -1.6, 0.25 + i * 0.45, -0.6, 0.34, 0.06, 0.34, 0xffc93c); for (const x of [-0.16, 0.16]) box(g, -1.6 + x, 0.25 + i * 0.45, -0.6, 0.05, 0.45, 0.05, 0xffc93c) }
    const jib = mover(g, ticks, (n, t) => (n.rotation.y = Math.sin(t * 0.3) * 0.7 + 0.2))
    jib.position.set(-1.6, 4.3, -0.6)
    rbox(jib, 1.1, 0.1, 0, 3.9, 0.14, 0.16, 0xffc93c, 0.03)
    rbox(jib, -0.85, -0.1, 0, 0.6, 0.45, 0.4, 0x596273, 0.04)
    rbox(jib, 0.2, -0.14, 0, 0.4, 0.34, 0.36, 0x2f8fe8, 0.06)
    cyl(jib, 2.6, -0.7, 0, 0.012, 0.012, 1.5, 0x23304a)
    rbox(jib, 2.6, -1.5, 0, 0.8, 0.14, 0.18, 0xf2504b, 0.02)
    for (const [x, y, z, c] of [[-3.0, 0.3, 0.6, 0x17b0a3], [-3.0, 0.9, 0.6, 0xf2504b], [3.0, 0.3, 0.7, 0x2f8fe8]]) { rbox(g, x, y, z, 1.2, 0.56, 0.62, c, 0.03); for (let i = -3; i <= 3; i++) box(g, x + i * 0.16, y, z + 0.32, 0.035, 0.46, 0.02, 0xffffff) }
    for (const x of [-0.3, 0.3, 0.9]) { cone(g, x, 0.3, 1.5, 0.17, 0.55, 0xff8a2a); box(g, x, 0.03, 1.5, 0.36, 0.05, 0.36, 0xff8a2a) }
  },
  (g, ticks) => { // Starlight Port: rocket, domes, a ringed planet
    cyl(g, 0, 0.12, -0.6, 1.4, 1.55, 0.24, 0x6b6f9a)
    cyl(g, 0, 1.55, -0.6, 0.48, 0.55, 2.3, 0xfafaff, { metal: 0.25, rough: 0.3 })
    cone(g, 0, 3.3, -0.6, 0.48, 1.2, 0xf2504b)
    disc(g, 0, 2.05, -0.09, 0.2, 0.1, 0x8fe3ff, { glow: 0.5 }); torus(g, 0, 2.05, -0.04, 0.21, 0.045, 0xffc93c)
    for (let i = 0; i < 4; i++) { const a = (i * Q) / 4 + 0.4; const f = rbox(g, 0.62 * Math.cos(a), 0.75, -0.6 + 0.62 * Math.sin(a), 0.42, 0.9, 0.09, 0xf2504b, 0.03); f.rotation.y = -a }
    for (const [x, z, r] of [[-2.5, -0.3, 0.9], [2.4, 0, 0.7]]) {
      A.add(g, new T.SphereGeometry(r, 24, 12, 0, Q, 0, P / 2), 0xaee4ff, x, 0.05, z, { opacity: 0.55, glow: 0.3 })
      torus(g, x, 0.06, z, r, 0.07, 0xc9d6df).rotation.x = P / 2
      sph(g, x, r * 0.35, z, r * 0.3, 0x58d17a)
    }
    const planet = mover(g, ticks, (n, t) => { n.rotation.y = t * 0.3; n.position.y = 4.6 + Math.sin(t * 0.7) * 0.2 })
    planet.position.set(2.6, 4.6, -1.5)
    sph(planet, 0, 0, 0, 0.55, 0xffb066, { glow: 0.25 })
    torus(planet, 0, 0, 0, 0.95, 0.07, 0xd7c4ff, { glow: 0.5 }).rotation.x = 1.25
    for (const x of [-3.2, 3.1]) tree(g, 'crystal', x, 0, 1.0, 1.2, x * 3)
  },
  (g, ticks) => { // Snowpeak: mountain with a cable car
    for (const [x, z, r, h] of [[-1.3, -1.3, 1.9, 3.8], [1.0, -1.7, 1.5, 2.9], [2.5, -0.9, 1.0, 1.9]]) {
      cone(g, x, h / 2, z, r, h, 0x8aa4bd, { flat: true }, 9)
      cone(g, x, h * 0.79, z, r * 0.46, h * 0.43, 0xffffff, { flat: true }, 9)
    }
    const a = [-1.3, 3.85, -1.1], b = [2.9, 0.9, 1.2]
    tube(g, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.18, (a[2] + b[2]) / 2], b], 0.018, 0x23304a)
    cyl(g, b[0], b[1] / 2, b[2], 0.07, 0.11, b[1], 0x596273)
    for (let k = 0; k < 2; k++) {
      const car = mover(g, ticks, (n, t) => {
        const u = (Math.sin(t * 0.22 + k * P) + 1) / 2
        n.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.45 - Math.sin(P * u) * 0.18, a[2] + (b[2] - a[2]) * u)
      })
      rbox(car, 0, -0.05, 0, 0.52, 0.42, 0.36, k ? 0xffc93c : 0xf2504b, 0.1)
      rbox(car, 0, 0, 0.19, 0.38, 0.18, 0.02, 0xbfeaff, 0.01)
      cyl(car, 0, 0.3, 0, 0.018, 0.018, 0.34, 0x23304a)
    }
    rbox(g, -2.8, 0.4, 0.4, 1.1, 0.75, 0.8, 0xa86c3f, 0.05)
    const roof = cone(g, -2.8, 1.1, 0.4, 0.92, 0.6, 0xf4fbff, { flat: true }, 4); roof.rotation.y = P / 4
    rbox(g, -2.8, 0.45, 0.82, 0.24, 0.24, 0.03, 0xffe38a, 0.02, { glow: 0.8 })
  },
  (g, ticks) => { // Twinkle Fair: big wheel, tents, string lights
    for (const s of [-1, 1]) { const l = strut(g, [s * 1.3, 0, -0.9], [0, 2.7, -0.9], 0.16, 0x17b0a3); l.userData.dynamic = false }
    const wheel = mover(g, ticks, (n, t) => (n.rotation.z = t * 0.25))
    wheel.position.set(0, 2.7, -0.75)
    torus(wheel, 0, 0, 0, 2.15, 0.08, 0xf2504b); torus(wheel, 0, 0, 0, 1.75, 0.035, 0xffc93c)
    for (let i = 0; i < 8; i++) { const s = rbox(wheel, 0, 0, 0, 0.05, 4.3, 0.05, 0xffffff, 0.015); s.rotation.z = (i * P) / 8 }
    for (let i = 0; i < 32; i++) { const a = (i * Q) / 32; sph(wheel, 2.15 * Math.cos(a), 2.15 * Math.sin(a), 0.1, 0.06, i % 2 ? 0xffd23f : 0xfff6d0, { glow: 1.2 }) }
    disc(wheel, 0, 0, 0.1, 0.3, 0.2, 0x8b68e6)
    const cabins = Array.from({ length: 8 }, (_, i) => {
      const c = mover(g, ticks, (n, t) => { const a = t * 0.25 + (i * Q) / 8; n.position.set(2.15 * Math.cos(a), 2.7 + 2.15 * Math.sin(a) - 0.24, -0.55) })
      rbox(c, 0, -0.04, 0, 0.42, 0.3, 0.3, [0xf2504b, 0xffc93c, 0x17b0a3, 0x8b68e6][i % 4], 0.11)
      rbox(c, 0, 0.14, 0, 0.46, 0.07, 0.34, 0xffffff, 0.02)
      return c
    })
    for (const [x, c] of [[-3.0, 0xf2504b], [3.0, 0x2f8fe8]]) { cyl(g, x, 0.45, 0.6, 0.65, 0.65, 0.9, 0xfff2d8, null, 12); cone(g, x, 1.25, 0.6, 0.86, 0.75, c, { flat: true }, 12); sph(g, x, 1.68, 0.6, 0.09, 0xffc93c) }
  },
]

// Plant an island: terrain, landmark and greenery kept clear of the given circles.
export function buildIsland(w, { R = 13, detail = true, clear = [], landmarkAt = [0, 0, -5.5], landmarkScale = 1.15 } = {}) {
  const theme = THEMES[w], root = new T.Group(), still = node(root), ticks = [], r = rng(w * 31 + 7)
  const { edge } = terrain(still, theme, R, w, detail)
  const marks = node(still, ...landmarkAt)
  marks.scale.setScalar(landmarkScale)
  LANDMARKS[w](marks, ticks)
  marks.children.filter(c => c.userData.dynamic && c.isGroup).forEach(c => A.bake(c))
  flagPole(still, landmarkAt[0] - R * 0.34, 0, landmarkAt[2] + 0.5, [0xf2504b, 0xffc93c, 0x8b68e6][w % 3], ticks)
  const blocked = [...clear, [landmarkAt[0], landmarkAt[2], 4.3 * landmarkScale]]
  const free = (x, z, pad) => blocked.every(([bx, bz, br]) => Math.hypot(x - bx, z - bz) > br + pad)
  const spot = (min, max, pad) => {
    for (let i = 0; i < 40; i++) {
      const a = r() * Q, d = R * (min + r() * (max - min)), x = d * Math.cos(a), z = d * Math.sin(a)
      // keep the front of the island open so the camera can see
      if (z > R * 0.34 && Math.abs(x) < R * 0.55) continue
      if (free(x, z, pad)) return [x, z]
    }
    return null
  }
  const count = (n, f) => { for (let i = 0; i < n; i++) f(i) }
  const many = detail ? 1 : 0.34
  const solid = []
  count(Math.round(30 * many), i => { const p = spot(0.55, 0.82, 0.5); if (p) solid.push([p[0], p[1], 0.38]) && tree(still, theme.trees[i % theme.trees.length], p[0], 0, p[1], (detail ? 1.05 : 1.25) + r() * 0.6, i + w) })
  count(Math.round(14 * many), i => { const p = spot(0.82, 0.97, 0.2); if (p) rock(still, p[0], -0.35, p[1], 0.22 + r() * 0.4, w === 11 ? 0xdbe9f5 : w === 10 ? 0x8b86c4 : 0xa8a29a, i + w * 3) })
  const tufts = []
  if (detail) {
    count(70, i => { const p = spot(0.15, 0.82, 0.1); if (p) flower(still, p[0], 0, p[1], theme.flowers[i % theme.flowers.length]) })
    count(260, () => { const a = r() * Q, d = R * (0.1 + r() * 0.72), x = d * Math.cos(a), z = d * Math.sin(a); if (free(x, z, 0)) tufts.push([x, 0, z]) })
  }
  A.bake(still)
  A.grass(root, tufts, new T.Color(theme.high).multiplyScalar(0.92).getHex())
  return { root, edge, theme, solid, tick: t => ticks.forEach(f => f(t)) }
}
