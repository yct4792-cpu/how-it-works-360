// Pure kinematics for the 13 island machines. No DOM and no THREE, so it runs under `node --test`.
// Every moving value shown in 3D comes from solve(): nothing about a machine's behaviour is scripted.
export const TAU = Math.PI * 2
export const MODULE = 0.08 // pitch radius of a gear = MODULE * teeth / 2
export const pitch = t => (MODULE * t) / 2
export const WORM_RADIUS = 0.17
// Lifts, screws and winches travel up then back down instead of running for ever.
export const BOUNDED = new Set(['pulley', 'screw', 'crane', 'traction'])
export function sweep(machine, theta) {
  if (!BOUNDED.has(machine.key)) return theta
  const span = machine.turns * TAU, m = ((theta % (2 * span)) + 2 * span) % (2 * span)
  return m <= span ? m : 2 * span - m
}

const P = Math.PI
const gear = (id, t, extra = {}) => ({ id, kind: 'gear', t, ...extra })
const part = (id, kind, extra = {}) => ({ id, kind, ...extra })
const mesh = (from, dir) => ({ type: 'mesh', from, dir })
const shaft = from => ({ type: 'shaft', from })
const band = (from, via) => ({ type: 'band', from, via })

// needs = what must already be fitted before this part can go in.
export const MACHINES = [
  { world: 0, key: 'gearbox', turns: 1, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-1.1, 0], needs: ['frame'] }),
      gear('driver', 24, { at: [-1.1, 0], drive: shaft('motor'), needs: ['motor'] }),
      gear('pinion', 12, { drive: mesh('driver', 0), needs: ['driver'] }),
      part('wheel', 'wheel', { r: 0.95, drive: shaft('pinion'), z: 0.55, needs: ['pinion'] })],
    design: { part: 'pinion', param: 't', choices: [8, 12, 24], metric: 'turns', of: 'wheel', unit: 'turns', n: 2, targets: [0, 2, 1] },
    faults: [
      { id: 'bigpinion', set: { pinion: { t: 36 } }, suspect: 'pinion' },
      { id: 'loosewheel', unlink: ['wheel'], suspect: 'wheel' }] },

  { world: 1, key: 'cam', turns: 1, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [0, -0.55], needs: ['frame'] }),
      part('cam', 'cam', { base: 0.62, e: 0.28, drive: shaft('motor'), needs: ['motor'] }),
      part('guide', 'guide', { needs: ['frame'] }),
      part('follower', 'follower', { on: 'cam', guide: 'guide', needs: ['cam', 'guide'] }),
      part('rider', 'rider', { on: 'follower', needs: ['follower'] })],
    design: { part: 'cam', param: 'e', choices: [0.14, 0.28, 0.42], metric: 'lift', of: 'follower', unit: 'cm', scale: 100 / 14, targets: [2, 0, 1] },
    faults: [
      { id: 'centred', set: { cam: { e: 0 } }, suspect: 'cam' },
      { id: 'noguide', remove: ['guide'], suspect: 'guide' }] },

  { world: 2, key: 'pulley', turns: 3, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-1.9, -0.9], needs: ['frame'] }),
      part('drum', 'drum', { r: 0.2, drive: shaft('motor'), needs: ['motor'] }),
      part('topwheel', 'sheave', { r: 0.32, at: [0.35, 1.55], needs: ['frame'] }),
      part('box', 'load', { strands: 2, drum: 'drum', rope: 'rope', needs: ['frame'] }),
      part('rope', 'rope', { needs: ['drum', 'topwheel', 'box'] })],
    design: { part: 'box', param: 'strands', choices: [1, 2, 4], metric: 'lift', of: 'box', unit: 'cm', scale: 40 / (2 * TAU * 0.2), targets: [1, 2, 0] },
    faults: [
      { id: 'ropeoff', remove: ['rope'], suspect: 'rope' },
      { id: 'onestrand', set: { box: { strands: 1 } }, suspect: 'box' }] },

  { world: 3, key: 'chain', turns: 4, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-1.9, -0.9], needs: ['frame'] }),
      gear('lower', 12, { at: [-1.9, -0.9], drive: shaft('motor'), needs: ['motor'], sprocket: true }),
      gear('upper', 12, { at: [1.6, 0.9], drive: band('lower', 'chain'), needs: ['frame'], sprocket: true }),
      part('chain', 'band', { a: 'lower', b: 'upper', needs: ['lower', 'upper'] }),
      part('cart', 'towed', { on: 'chain', needs: ['chain'] }),
      part('dog', 'ratchet', { needs: ['frame'] })],
    design: { part: 'lower', param: 't', choices: [8, 12, 16], metric: 'links', of: 'lower', unit: 'links', targets: [2, 0, 1] },
    faults: [
      { id: 'chainoff', remove: ['chain'], suspect: 'chain' },
      { id: 'nodog', remove: ['dog'], suspect: 'dog' }] },

  { world: 4, key: 'walker', turns: 2, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { follow: 'pinion', needs: ['frame'] }),
      gear('pinion', 10, { seat: { on: 'leggear', dir: -0.32 }, drive: shaft('motor'), needs: ['motor'] }),
      gear('leggear', 20, { at: [0, 0], drive: mesh('pinion', -0.32), needs: ['pinion'] }),
      part('pinA', 'pin', { r: 0.36, phase: 0, drive: shaft('leggear'), needs: ['leggear'] }),
      part('pinB', 'pin', { r: 0.36, phase: P, drive: shaft('leggear'), needs: ['leggear'] }),
      part('legA', 'leg', { pin: 'pinA', needs: ['pinA'] }),
      part('legB', 'leg', { pin: 'pinB', needs: ['pinB'] })],
    design: { part: 'pinion', param: 't', choices: [5, 10, 20], metric: 'steps', of: 'leggear', unit: 'steps', targets: [2, 0, 1] },
    faults: [
      { id: 'samephase', set: { pinB: { phase: 0 } }, suspect: 'pinB' },
      { id: 'gap', gap: ['leggear'], suspect: 'leggear' }] },

  { world: 5, key: 'idler', turns: 4, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-1.7, 0], needs: ['frame'] }),
      gear('input', 16, { at: [-1.7, 0], drive: shaft('motor'), needs: ['motor'] }),
      gear('idler', 12, { drive: mesh('input', 0), needs: ['input'] }),
      gear('output', 32, { drive: mesh('idler', 0), needs: ['idler'] }),
      part('wheel', 'wheel', { r: 0.85, drive: shaft('output'), z: 0.55, needs: ['output'] })],
    design: { part: 'output', param: 't', choices: [16, 24, 32], metric: 'turns', of: 'wheel', unit: 'turns', n: 6, targets: [0, 2, 1] },
    faults: [
      { id: 'noidler', remove: ['idler'], suspect: 'idler' },
      { id: 'reversed', remove: ['idler'], set: { output: { drive: { type: 'mesh', from: 'input', dir: 0 } } }, suspect: 'idler' }] },

  { world: 6, key: 'screw', turns: 6, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-0.7, 1.45], needs: ['frame'] }),
      part('screw', 'screw', { lead: 0.2, length: 2.4, drive: shaft('motor'), needs: ['motor'] }),
      part('nut', 'nut', { on: 'screw', needs: ['screw'] }),
      part('strut', 'strut', { on: 'nut', needs: ['nut'] }),
      part('tyre', 'tyre', { on: 'strut', needs: ['strut'] })],
    design: { part: 'screw', param: 'lead', choices: [0.1, 0.2, 0.4], metric: 'travel', of: 'nut', unit: 'mm', scale: 40, targets: [1, 2, 0] },
    faults: [
      { id: 'stripped', remove: ['nut'], suspect: 'nut' },
      { id: 'finethread', set: { screw: { lead: 0.04 } }, suspect: 'screw' }] },

  { world: 7, key: 'conveyor', turns: 2, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-1.9, -0.4], needs: ['frame'] }),
      part('drive', 'pulley', { r: 0.34, at: [-1.9, -0.4], drive: shaft('motor'), needs: ['motor'] }),
      part('tail', 'pulley', { r: 0.34, at: [1.9, -0.4], drive: band('drive', 'belt'), needs: ['frame'] }),
      part('belt', 'band', { a: 'drive', b: 'tail', needs: ['drive', 'tail'] }),
      part('cone', 'towed', { on: 'belt', needs: ['belt'] }),
      part('sensor', 'sensor', { needs: ['frame'] })],
    design: { part: 'drive', param: 'r', choices: [0.2, 0.34, 0.5], metric: 'roll', of: 'drive', unit: 'cm', scale: 100 / TAU, targets: [2, 0, 1] },
    faults: [
      { id: 'beltoff', remove: ['belt'], suspect: 'belt' },
      { id: 'nosensor', remove: ['sensor'], suspect: 'sensor' }] },

  { world: 8, key: 'engine', turns: 1, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [1.35, 0], needs: ['frame'] }),
      part('flywheel', 'flywheel', { r: 0.95, drive: shaft('motor'), needs: ['motor'] }),
      part('pin', 'pin', { r: 0.42, phase: 0, drive: shaft('flywheel'), needs: ['flywheel'] }),
      part('piston', 'slider', { pin: 'pin', rod: 'rod', length: 1.7, needs: ['frame'] }),
      part('rod', 'rod', { from: 'pin', to: 'piston', needs: ['pin', 'piston'] }),
      part('valve', 'valve', { r: 0.14, phase: P / 2, drive: shaft('flywheel'), needs: ['flywheel', 'piston'] })],
    design: { part: 'pin', param: 'r', choices: [0.25, 0.42, 0.6], metric: 'stroke', of: 'piston', unit: 'cm', scale: 50, targets: [2, 0, 1] },
    faults: [
      { id: 'timing', set: { valve: { phase: 0 } }, suspect: 'valve' },
      { id: 'rodoff', remove: ['rod'], suspect: 'rod' }] },

  { world: 9, key: 'crane', turns: 3, load: 2, reach: 2.4, arm: 1.2, parts: [
      part('frame', 'frame'),
      part('counter', 'counter', { blocks: 4, needs: ['frame'] }),
      part('motor', 'motor', { at: [-0.75, 1.25], needs: ['frame'] }),
      part('drum', 'drum', { r: 0.18, drive: shaft('motor'), needs: ['motor', 'counter'] }),
      part('topwheel', 'sheave', { r: 0.2, at: [2.4, 1.6], needs: ['frame'] }),
      part('hook', 'load', { strands: 1, drum: 'drum', rope: 'rope', needs: ['frame'] }),
      part('rope', 'rope', { needs: ['drum', 'topwheel', 'hook'] })],
    design: { part: 'counter', param: 'blocks', choices: [2, 4, 6], metric: 'balance', of: 'counter', unit: 'blocks', targets: [1] },
    faults: [
      { id: 'nocounter', set: { counter: { blocks: 0 } }, suspect: 'counter' },
      { id: 'ropeoff', remove: ['rope'], suspect: 'rope' }] },

  { world: 10, key: 'worm', turns: 8, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [-1.75, -1.05], needs: ['frame'] }),
      part('worm', 'worm', { drive: shaft('motor'), needs: ['motor'] }),
      gear('wormwheel', 30, { at: [0, 0.45], drive: { type: 'worm', from: 'worm' }, needs: ['worm'] }),
      part('dish', 'dish', { drive: shaft('wormwheel'), needs: ['wormwheel'] })],
    design: { part: 'wormwheel', param: 't', choices: [20, 30, 40], metric: 'degrees', of: 'dish', unit: '°', targets: [0, 2, 1] },
    faults: [
      { id: 'wormgap', gap: ['wormwheel'], suspect: 'worm' },
      { id: 'bigwheel', set: { wormwheel: { t: 60 } }, suspect: 'wormwheel' }] },

  { world: 11, key: 'traction', turns: 2, cabin: 4, people: 4, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { at: [0, 1.5], needs: ['frame'] }),
      part('sheave', 'sheave', { r: 0.4, at: [0, 1.5], drive: shaft('motor'), needs: ['motor'] }),
      part('brake', 'brake', { needs: ['motor'] }),
      part('cabin', 'load', { strands: 1, drum: 'sheave', rope: 'rope', needs: ['frame', 'brake'] }),
      part('counter', 'counter', { blocks: 6, needs: ['frame'] }),
      part('rope', 'rope', { needs: ['sheave', 'cabin', 'counter'] })],
    design: { part: 'counter', param: 'blocks', choices: [4, 6, 8], metric: 'worst', of: 'counter', unit: 'blocks', targets: [1] },
    faults: [
      { id: 'nocounter', set: { counter: { blocks: 0 } }, suspect: 'counter' },
      { id: 'nobrake', remove: ['brake'], suspect: 'brake' }] },

  { world: 12, key: 'ferris', turns: 6, parts: [
      part('frame', 'frame'),
      part('motor', 'motor', { follow: 'drive', needs: ['frame'] }),
      gear('drive', 10, { seat: { on: 'rim', dir: 0.93 }, drive: shaft('motor'), needs: ['motor'] }),
      gear('rim', 40, { at: [0, 0.5], drive: mesh('drive', 0.93), needs: ['drive'], rim: true }),
      part('hubpins', 'pivots', { drive: shaft('rim'), needs: ['rim'] }),
      part('cabins', 'cabins', { count: 6, free: true, on: 'hubpins', needs: ['hubpins'] })],
    design: { part: 'drive', param: 't', choices: [8, 10, 20], metric: 'degrees', of: 'rim', unit: '°', targets: [2, 0, 1] },
    faults: [
      { id: 'stuckpivot', set: { cabins: { free: false } }, suspect: 'cabins' },
      { id: 'drivegap', gap: ['rim'], suspect: 'rim' }] },
]

export const machineFor = world => MACHINES[world]

// A machine with some parts left out and/or changed (puzzle choice or injected fault).
export function configure(machine, { fitted, overrides = {}, fault = null } = {}) {
  const have = new Set(fitted || machine.parts.map(p => p.id))
  for (const id of fault?.remove || []) have.delete(id)
  const parts = {}
  for (const p of machine.parts) parts[p.id] = { ...p, ...(overrides[p.id] || {}), ...(fault?.set?.[p.id] || {}) }
  return { machine, parts, have, gap: new Set(fault?.gap || []), unlink: new Set(fault?.unlink || []) }
}

// Signed speed of a rotating part relative to the motor, or null when nothing drives it.
export function ratioOf(cfg, id, seen = new Set()) {
  const p = cfg.parts[id]
  if (!p || !cfg.have.has(id) || seen.has(id)) return null
  if (p.kind === 'motor') return 1
  const d = p.drive
  if (!d || cfg.gap.has(id) || cfg.unlink.has(id)) return null
  seen.add(id)
  const up = ratioOf(cfg, d.from, seen)
  if (up === null) return null
  const from = cfg.parts[d.from]
  if (d.type === 'shaft') return up
  if (d.type === 'mesh') return (-up * from.t) / p.t
  if (d.type === 'worm') return up / p.t // one thread: one wheel tooth per worm turn
  if (d.type === 'band') {
    if (!cfg.have.has(d.via)) return null
    return up * ((from.t ?? from.r) / (p.t ?? p.r))
  }
  return null
}

// Centre of a part on the display board. Meshed gears sit exactly one pitch-radius sum apart.
export function positionOf(cfg, id) {
  const p = cfg.parts[id]
  if (!p) return [0, 0]
  // A motor gear that can be swapped moves itself, so the big gear it drives stays put.
  if (p.seat) {
    const q = cfg.parts[p.seat.on]
    const reach = pitch(q.t) + pitch(p.t) + (cfg.gap.has(q.id) ? 0.22 : 0)
    return [q.at[0] - reach * Math.cos(p.seat.dir), q.at[1] - reach * Math.sin(p.seat.dir)]
  }
  if (p.follow) return positionOf(cfg, p.follow)
  if (p.drive?.type === 'mesh' && !p.at) {
    const [x, y] = positionOf(cfg, p.drive.from)
    let reach = pitch(cfg.parts[p.drive.from].t) + pitch(p.t)
    if (cfg.gap.has(id)) reach += 0.22
    return [x + reach * Math.cos(p.drive.dir), y + reach * Math.sin(p.drive.dir)]
  }
  if (p.drive?.type === 'worm') {
    // The wheel rests on top of the worm, whatever its size.
    const [, wy] = positionOf(cfg, p.drive.from)
    return [p.at[0], wy + WORM_RADIUS + pitch(p.t) + (cfg.gap.has(id) ? 0.22 : 0)]
  }
  if (p.at) return p.at
  if (p.drive) return positionOf(cfg, p.drive.from)
  return [0, 0]
}

// Rotation that makes meshed teeth interleave instead of overlapping.
export function phaseOf(cfg, id) {
  const p = cfg.parts[id]
  if (!p?.drive) return 0
  const d = p.drive
  if (d.type === 'mesh') {
    const a = cfg.parts[d.from], phi = d.dir
    return Math.PI + phi * (1 + a.t / p.t) - Math.PI / p.t - (phaseOf(cfg, d.from) * a.t) / p.t
  }
  if (d.type === 'shaft') return p.kind === 'gear' ? phaseOf(cfg, d.from) : 0
  return 0
}

export function angleOf(cfg, id, theta) {
  const r = ratioOf(cfg, id)
  return phaseOf(cfg, id) + (r === null ? 0 : r * theta)
}

export function pinPoint(cfg, pinId, theta) {
  const p = cfg.parts[pinId]
  const [x, y] = positionOf(cfg, p.drive.from)
  const a = angleOf(cfg, p.drive.from, theta) + (p.phase || 0)
  return [x + p.r * Math.cos(a), y + p.r * Math.sin(a)]
}

// Slider on a horizontal guide at the crank's height, rod of fixed length, slider to the left of the crank.
export function sliderX(cfg, sliderId, theta) {
  const s = cfg.parts[sliderId]
  const pin = cfg.parts[s.pin]
  const [, cy] = positionOf(cfg, pin.drive.from)
  if (!cfg.have.has(s.rod) || !cfg.have.has(s.pin)) return positionOf(cfg, pin.drive.from)[0] - s.length
  const [px, py] = pinPoint(cfg, s.pin, theta)
  return px - Math.sqrt(s.length * s.length - (py - cy) * (py - cy))
}

export function followerHeight(cfg, camId, theta) {
  const c = cfg.parts[camId]
  const [, y] = positionOf(cfg, camId)
  // Flat follower on a circular eccentric: highest point = axle + radius + e·sin θ.
  return y + c.base + c.e * Math.sin(angleOf(cfg, camId, theta))
}

export function screwTravel(cfg, screwId, theta) {
  const r = ratioOf(cfg, screwId)
  if (r === null) return 0
  return (cfg.parts[screwId].lead * r * theta) / TAU
}

export function loadHeight(cfg, loadId, theta) {
  const l = cfg.parts[loadId]
  const drum = cfg.parts[l.drum]
  const r = ratioOf(cfg, l.drum)
  if (r === null || !cfg.have.has(l.rope)) return 0
  return (drum.r * r * theta) / l.strands
}

// The number a design puzzle asks for, computed for one full turn of the motor unless stated.
export function metric(cfg, kind, id) {
  const r = Math.abs(ratioOf(cfg, id) ?? 0)
  const p = cfg.parts[id]
  const scale = cfg.machine.design.scale || 1
  const round = v => Math.round(v * 100) / 100
  switch (kind) {
    case 'turns': return round(r * (cfg.machine.design.n || 2)) // wheel turns for n motor turns
    case 'steps': return round(r * 2 * 4) // two feet, four motor turns
    case 'links': return round(r * p.t * 2) // chain links moved in two motor turns
    case 'degrees': return round(r * 360 * 2) // degrees turned in two motor turns
    case 'lift': return p.kind === 'follower'
      ? round((cfg.have.has(p.guide) ? 2 * cfg.parts[p.on].e : 0) * scale)
      : round(loadHeight(cfg, id, TAU * 2) * scale)
    case 'roll': return round(TAU * p.r * r * scale)
    case 'travel': return round(Math.abs(screwTravel(cfg, p.on, TAU * 3)) * scale)
    case 'stroke': return round(2 * cfg.parts[p.pin].r * scale)
    case 'balance': return balance(cfg)
    case 'worst': return worstImbalance(cfg)
    default: return 0
  }
}

// Crane: turning effect of the counterweight minus the load. 0 means balanced.
export function balance(cfg) {
  const m = cfg.machine
  return Math.round((cfg.parts.counter.blocks * m.arm - m.load * m.reach) * 100) / 100
}

// Lift: the biggest weight difference the motor must handle, comparing an empty and a full cabin.
export function worstImbalance(cfg) {
  const { cabin, people } = cfg.machine
  const c = cfg.parts.counter.blocks
  return Math.max(Math.abs(cabin - c), Math.abs(cabin + people - c))
}

// What a correct design puzzle level asks for.
export function designTarget(machine, level) {
  const d = machine.design
  const index = d.targets[level % d.targets.length]
  const value = d.choices[index]
  const cfg = configure(machine, { overrides: { [d.part]: { [d.param]: value } } })
  return { index, value, reading: metric(cfg, d.metric, d.of) }
}

export function designCheck(machine, level, choice) {
  const d = machine.design
  const cfg = configure(machine, { overrides: { [d.part]: { [d.param]: d.choices[choice] } } })
  const reading = metric(cfg, d.metric, d.of)
  const goal = designTarget(machine, level)
  return { reading, goal: goal.reading, ok: choice === goal.index }
}

// Wonder Wheel loading puzzle: how far the riders pull the wheel off balance.
export function wheelImbalance(weights) {
  let x = 0, y = 0
  weights.forEach((w, i) => { const a = (i * TAU) / weights.length; x += w * Math.cos(a); y += w * Math.sin(a) })
  return Math.round(Math.hypot(x, y) * 1000) / 1000
}
export const LOADING_LEVELS = [
  { riders: [1, 1] },
  { riders: [1, 1, 1] },
  { riders: [2, 2, 1, 1] },
  { riders: [2, 1, 2, 1, 2, 1] },
  { riders: [2, 2, 2, 1, 1, 1] },
]

// Coaster hill lab: an ideal cart released from rest, with no friction or air resistance.
export const DROP = 10 // metres
export const HILLS = [4, 7, 9, 12]
export function coaster(height, at) {
  // speed (m/s) and energy shares at a point `at` metres high
  const reach = Math.max(0, DROP - at)
  return { speed: Math.round(Math.sqrt(2 * 9.81 * reach) * 10) / 10, stored: at / DROP, moving: reach / DROP }
}
export const crosses = height => height < DROP
// Track height (m) along x in 0..1: start hill, valley, second hill, finish.
export function track(height, x) {
  const ease = u => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, u)))) / 2
  if (x < 0.34) return DROP * (1 - ease(x / 0.34))
  if (x < 0.66) return height * ease((x - 0.34) / 0.32)
  return height * (1 - ease((x - 0.66) / 0.34))
}
// Where the cart is after `t` seconds of the replay (0..1 along the track). It turns back if the hill is too high.
export function ride(height, seconds) {
  let x = 0.001, dir = 1
  const dt = 1 / 120
  for (let t = 0; t < seconds; t += dt) {
    const h = track(height, x), v = Math.sqrt(Math.max(0, 2 * 9.81 * (DROP - h)))
    const slope = (track(height, x + 0.001) - h) / 0.04 // metres up per metre along a 40 m ride
    if (dir > 0 && h >= DROP - 0.02 && x > 0.1) dir = -1
    else if (dir < 0 && h >= DROP - 0.02 && x < 0.1) dir = 1
    x += (dir * Math.max(1.2, v) * dt) / (40 * Math.hypot(1, slope))
    if (x >= 1) return 1
    x = Math.max(0, x)
  }
  return x
}

// --- Assembly rules ---
export function canFit(machine, fitted, id) {
  const p = machine.parts.find(q => q.id === id)
  return !!p && !fitted.includes(id) && (p.needs || []).every(n => fitted.includes(n))
}
export function blockers(machine, fitted, id) {
  return machine.parts.filter(p => fitted.includes(p.id) && (p.needs || []).includes(id)).map(p => p.id)
}
export function canRemove(machine, fitted, id) {
  return fitted.includes(id) && id !== 'frame' && blockers(machine, fitted, id).length === 0
}
export function missingFor(machine, fitted, id) {
  const p = machine.parts.find(q => q.id === id)
  return (p?.needs || []).filter(n => !fitted.includes(n))
}
