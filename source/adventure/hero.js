// Pip, the young engineer: an original character built from simple shapes, with a walk, idle, wave and cheer.
import * as T from 'three'
import * as A from './art.js'

const { P, Q, egg, sph, rbox, cyl, disc, torus, capsule, node } = A

export function makeHero(outfit) {
  const root = new T.Group()
  root.userData.dynamic = true
  const coat = new T.MeshStandardMaterial({ color: outfit.coat, roughness: 0.55 })
  const cap = new T.MeshStandardMaterial({ color: outfit.cap, roughness: 0.5 })
  const skin = 0xf2b98c, hair = 0x5a3322, pants = 0x2c4a73, boot = 0x6b3f2a
  const body = node(root, 0, 0.62, 0)
  egg(body, 0, 0.2, 0, 0.27, 0.33, 0.22, coat)
  rbox(body, 0, -0.02, 0, 0.42, 0.1, 0.34, 0x8a5a2c, 0.04)
  disc(body, 0, -0.02, 0.18, 0.05, 0.03, 0xffc93c, { metal: 0.5, rough: 0.3 })
  for (const s of [-1, 1]) { const strap = rbox(body, s * 0.13, 0.25, 0.2, 0.06, 0.42, 0.04, 0x8a5a2c, 0.02); strap.rotation.x = -0.14 }
  // backpack with a spanner and a little antenna
  rbox(body, 0, 0.22, -0.27, 0.36, 0.42, 0.2, 0x2fa18c, 0.09)
  rbox(body, 0, 0.12, -0.39, 0.24, 0.16, 0.06, 0xffc93c, 0.03)
  const spanner = node(body, 0.16, 0.46, -0.3)
  rbox(spanner, 0, 0.06, 0, 0.05, 0.3, 0.04, 0xc9d6df, 0.015, { metal: 0.6, rough: 0.3 })
  torus(spanner, 0, 0.23, 0, 0.055, 0.025, 0xc9d6df, { metal: 0.6, rough: 0.3 }, P * 1.5).rotation.z = P * 0.75

  const head = node(body, 0, 0.67, 0)
  egg(head, 0, 0, 0, 0.29, 0.28, 0.27, skin)
  egg(head, 0, 0.07, -0.05, 0.31, 0.27, 0.27, hair)
  for (const [x, y, r] of [[-0.19, 0.14, 0.09], [-0.07, 0.19, 0.11], [0.08, 0.19, 0.1], [0.19, 0.13, 0.08]]) egg(head, x, y, 0.17, r, r * 0.62, r * 0.6, hair)
  const eyes = []
  for (const s of [-1, 1]) {
    const eye = node(head, s * 0.11, 0.0, 0.245)
    egg(eye, 0, 0, 0, 0.062, 0.075, 0.03, 0xffffff)
    egg(eye, s * -0.006, -0.004, 0.024, 0.04, 0.052, 0.018, 0x24334f)
    sph(eye, -0.012, 0.022, 0.042, 0.013, 0xffffff, { glow: 0.8 })
    eyes.push(eye)
    egg(head, s * 0.18, -0.08, 0.205, 0.05, 0.03, 0.02, 0xf7867e)
    egg(head, s * 0.285, -0.02, 0, 0.05, 0.07, 0.05, skin)
    rbox(head, s * 0.11, 0.1, 0.262, 0.09, 0.022, 0.02, hair, 0.008)
  }
  egg(head, 0, -0.055, 0.272, 0.032, 0.027, 0.024, 0xe8a47a)
  const smile = torus(head, 0, -0.105, 0.245, 0.062, 0.012, 0x8a2f2f, null, P)
  smile.rotation.z = P
  // cap with goggles
  const lid = A.add(head, new T.SphereGeometry(0.315, 24, 12, 0, Q, 0, P / 2.1), cap, 0, 0.11, -0.02)
  lid.scale.y = 0.85
  rbox(head, 0, 0.14, 0.27, 0.3, 0.04, 0.2, cap, 0.018).rotation.x = 0.12
  for (const s of [-1, 1]) {
    torus(head, s * 0.095, 0.245, 0.235, 0.065, 0.02, 0xc9d6df, { metal: 0.6, rough: 0.25 }).rotation.x = -0.4
    disc(head, s * 0.095, 0.245, 0.23, 0.055, 0.02, 0x8fe3ff, { rough: 0.1, metal: 0.2 }).rotation.x = -0.4
  }
  sph(head, 0, 0.38, -0.02, 0.045, 0xffc93c)

  const limb = (parent, x, y, len, r, col, end) => {
    const top = node(parent, x, y, 0)
    capsule(top, 0, -len / 2, 0, r, len * 0.8, col)
    const low = node(top, 0, -len, 0)
    capsule(low, 0, -len / 2, 0, r * 0.88, len * 0.72, col === coat ? coat : col)
    end(low, -len)
    return { top, low }
  }
  const arms = [-1, 1].map(s => limb(body, s * 0.31, 0.38, 0.2, 0.065, coat, (low, y) => sph(low, 0, y - 0.02, 0, 0.07, skin)))
  const legs = [-1, 1].map(s => limb(body, s * 0.12, -0.04, 0.27, 0.085, pants, (low, y) => rbox(low, 0, y - 0.01, 0.05, 0.16, 0.13, 0.27, boot, 0.06)))
  root.traverse(o => { if (o.isMesh) o.castShadow = true })

  let phase = 0, mood = 0
  return {
    root,
    setOutfit(o) { coat.color.setHex(o.coat); cap.color.setHex(o.cap) },
    cheer() { mood = 1.8 },
    // speed: 0 = standing, 1 = full walking pace
    update(dt, time, speed, waving = false) {
      phase += dt * (3 + speed * 7.5)
      const w = Math.min(1, speed)
      legs.forEach((l, i) => {
        const s = Math.sin(phase + i * P)
        l.top.rotation.x = s * 0.75 * w
        l.low.rotation.x = Math.max(0, -Math.cos(phase + i * P)) * 1.0 * w
      })
      arms.forEach((a, i) => {
        a.top.rotation.x = -Math.sin(phase + i * P) * 0.7 * w
        a.top.rotation.z = (i ? 1 : -1) * (0.16 + 0.03 * Math.sin(time * 2))
        a.low.rotation.x = -0.25 - 0.3 * w
        a.low.rotation.z = 0
      })
      body.position.y = 0.62 + Math.abs(Math.sin(phase)) * 0.055 * w + Math.sin(time * 2.2) * 0.012 * (1 - w)
      body.rotation.x = 0.1 * w
      head.rotation.y = w < 0.1 ? Math.sin(time * 0.7) * 0.22 : 0
      head.rotation.z = Math.sin(time * 1.3) * 0.035
      const blink = time % 3.7 > 3.55 ? 0.1 : 1
      eyes.forEach(e => (e.scale.y = blink))
      if (waving) { arms[1].top.rotation.z = 2.5; arms[1].top.rotation.x = 0; arms[1].low.rotation.z = Math.sin(time * 9) * 0.55 }
      if (mood > 0) {
        mood -= dt
        root.position.y += Math.abs(Math.sin(mood * 8)) * 0.35
        arms.forEach((a, i) => { a.top.rotation.z = (i ? 1 : -1) * 2.55; a.top.rotation.x = 0 })
      }
    },
  }
}
