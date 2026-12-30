import test from 'node:test'
import assert from 'node:assert/strict'
import * as M from '../adventure/mech.js'

const TAU = Math.PI * 2
const cfgs = m => M.configure(m)

test('there is one machine per island, in island order', () => {
  assert.equal(M.MACHINES.length, 13)
  M.MACHINES.forEach((m, i) => assert.equal(m.world, i))
})

test('every machine can be built part by part and taken apart again', () => {
  for (const m of M.MACHINES) {
    const fitted = []
    for (let pass = 0; pass < 20 && fitted.length < m.parts.length; pass++)
      for (const p of m.parts) if (M.canFit(m, fitted, p.id)) fitted.push(p.id)
    assert.equal(fitted.length, m.parts.length, m.key + ' cannot be completed')
    for (let pass = 0; pass < 20; pass++)
      for (const p of [...fitted]) if (M.canRemove(m, fitted, p)) fitted.splice(fitted.indexOf(p), 1)
    assert.deepEqual(fitted, ['frame'], m.key + ' cannot be taken apart')
  }
})

test('a part cannot be fitted before what it rests on', () => {
  const m = M.machineFor(4)
  assert.equal(M.canFit(m, ['frame'], 'leggear'), false)
  assert.deepEqual(M.missingFor(m, ['frame'], 'leggear'), ['pinion'])
  assert.equal(M.canRemove(m, ['frame', 'motor', 'pinion'], 'motor'), false)
})

test('every rotating part is driven when complete', () => {
  for (const m of M.MACHINES) {
    const c = cfgs(m)
    for (const p of m.parts) if (p.drive) assert.notEqual(M.ratioOf(c, p.id), null, m.key + ':' + p.id)
  }
})

test('meshed gears keep tooth on gap through a whole turn', () => {
  for (const m of M.MACHINES) {
    const variants = [{}]
    const d = m.design
    if (d.param === 't') for (const v of d.choices) variants.push({ [d.part]: { t: v } })
    for (const overrides of variants) {
      const c = M.configure(m, { overrides })
      for (const p of m.parts) {
        if (p.drive?.type !== 'mesh') continue
        const a = c.parts[p.drive.from], b = c.parts[p.id], phi = p.drive.dir
        for (let i = 0; i < 12; i++) {
          const th = (i / 12) * TAU
          const pa = ((phi - M.angleOf(c, a.id, th)) * a.t) / TAU
          const pb = ((phi + Math.PI - M.angleOf(c, b.id, th)) * b.t) / TAU
          const off = (((pa + pb - 0.5) % 1) + 1) % 1
          assert.ok(Math.min(off, 1 - off) < 1e-6, `${m.key} ${a.id}-${b.id} off ${off}`)
        }
        const [ax, ay] = M.positionOf(c, a.id), [bx, by] = M.positionOf(c, b.id)
        assert.ok(Math.abs(Math.hypot(bx - ax, by - ay) - M.pitch(a.t) - M.pitch(b.t)) < 1e-9)
      }
    }
  }
})

test('every design level has one choice that gives the asked reading', () => {
  for (const m of M.MACHINES) {
    m.design.targets.forEach((_, level) => {
      const readings = m.design.choices.map((_, i) => M.designCheck(m, level, i))
      const goal = readings.find(r => r.ok).goal
      assert.equal(readings.filter(r => r.ok).length, 1)
      // For lift balance puzzles the goal is a property (0 or smallest worst case); elsewhere readings must differ.
      assert.equal(readings.filter(r => r.reading === goal).length, 1, `${m.key} level ${level}: ${readings.map(r => r.reading)}`)
    })
  }
})

test('crane balances and lift counterweight minimises the worst case', () => {
  const crane = M.machineFor(9)
  assert.equal(M.balance(cfgs(crane)), 0)
  const lift = M.machineFor(11)
  const worst = lift.design.choices.map(v => M.worstImbalance(M.configure(lift, { overrides: { counter: { blocks: v } } })))
  assert.equal(Math.min(...worst), worst[1])
})

test('faults change what the machine does', () => {
  const c = (w, id) => { const m = M.machineFor(w); return M.configure(m, { fault: m.faults.find(f => f.id === id) }) }
  assert.equal(Math.abs(M.ratioOf(c(0, 'bigpinion'), 'wheel')), 24 / 36)
  assert.equal(M.ratioOf(c(0, 'loosewheel'), 'wheel'), null)
  assert.equal(M.followerHeight(c(1, 'centred'), 'cam', 0), M.followerHeight(c(1, 'centred'), 'cam', 1))
  assert.equal(M.loadHeight(c(2, 'ropeoff'), 'box', 3), 0)
  assert.equal(M.ratioOf(c(3, 'chainoff'), 'upper'), null)
  assert.equal(M.ratioOf(c(4, 'gap'), 'leggear'), null)
  assert.ok(M.ratioOf(c(5, 'reversed'), 'wheel') < 0)
  assert.ok(M.ratioOf(cfgs(M.machineFor(5)), 'wheel') > 0)
  assert.equal(M.ratioOf(c(5, 'noidler'), 'wheel'), null)
  assert.equal(M.ratioOf(c(10, 'wormgap'), 'dish'), null)
  assert.equal(M.ratioOf(c(12, 'drivegap'), 'rim'), null)
})

test('every fault names a real part of its machine', () => {
  for (const m of M.MACHINES) for (const f of m.faults) assert.ok(m.parts.some(p => p.id === f.suspect), m.key + f.id)
})

test('walker feet are half a turn apart; the faulty build moves them together', () => {
  const m = M.machineFor(4)
  const ok = cfgs(m), bad = M.configure(m, { fault: m.faults[0] })
  const h = c => [M.pinPoint(c, 'pinA', 1.3), M.pinPoint(c, 'pinB', 1.3)]
  const [a, b] = h(ok), [x, y] = h(bad)
  assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.7)
  assert.ok(Math.hypot(x[0] - y[0], x[1] - y[1]) < 1e-9)
})

test('piston stroke is twice the crank radius and the rod never stretches', () => {
  const c = cfgs(M.machineFor(8))
  const xs = []
  for (let i = 0; i < 360; i++) {
    const th = (i / 360) * TAU, x = M.sliderX(c, 'piston', th), [px, py] = M.pinPoint(c, 'pin', th)
    assert.ok(Math.abs(Math.hypot(px - x, py - 0) - 1.7) < 1e-9)
    xs.push(x)
  }
  assert.ok(Math.abs(Math.max(...xs) - Math.min(...xs) - 0.84) < 0.001)
})

test('screw travel is lead times turns; pulley lift shares across strands', () => {
  const s = cfgs(M.machineFor(6))
  assert.ok(Math.abs(M.screwTravel(s, 'screw', TAU * 5) - 1) < 1e-9)
  const p = cfgs(M.machineFor(2))
  assert.ok(Math.abs(M.loadHeight(p, 'box', TAU) - (TAU * 0.2) / 2) < 1e-9)
})

test('wheel loading levels can all be balanced on six cabins', () => {
  const places = (riders, slots, used = new Set()) => {
    if (!riders.length) return M.wheelImbalance(slots) < 0.001
    const [w, ...rest] = riders
    for (let i = 0; i < 6; i++) {
      if (used.has(i)) continue
      used.add(i); slots[i] = w
      const ok = places(rest, slots, used)
      used.delete(i); slots[i] = 0
      if (ok) return true
    }
    return false
  }
  M.LOADING_LEVELS.forEach((l, i) => assert.ok(places(l.riders, [0, 0, 0, 0, 0, 0]), 'level ' + i))
})
