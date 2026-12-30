import test from 'node:test'
import assert from 'node:assert/strict'
import * as G from '../adventure/progress.js'
import { MACHINES } from '../adventure/mech.js'

test('a new player starts with only the first island open', () => {
  const a = G.ensure({})
  assert.deepEqual(G.JOURNEY.filter(w => G.unlocked(a, w)), [G.JOURNEY[0]])
  assert.equal(new Set(G.JOURNEY).size, 13)
})
test('two stars open the next island', () => {
  const a = G.ensure({}), [first, second] = G.JOURNEY
  a.build.push(first)
  assert.equal(G.unlocked(a, second), false)
  for (const f of MACHINES[first].faults) G.add(a.fix, first, f.id)
  assert.equal(G.stars(a, first), 2)
  assert.equal(G.unlocked(a, second), true)
})
test('islands already played in the old save stay open', () => {
  const a = G.ensure({})
  assert.equal(G.unlocked(a, 12, [65 + 12 * 5 + 2]), true)
  assert.equal(G.unlocked(a, 11, [65 + 12 * 5 + 2]), false)
})
test('a backup merges and rubbish is ignored', () => {
  const a = G.ensure({})
  a.build.push(4)
  G.merge(a, { build: [0, 99], cogs: { 4: [0, 1, 2], 5: ['x'] }, fix: { 4: ['gap', 'made-up'] }, open: true, design: { 4: [0] } })
  assert.deepEqual(a.build, [4])
  assert.deepEqual(a.cogs[4], [0, 1, 2])
  assert.equal(a.cogs[5], undefined)
  assert.deepEqual(a.fix[4], ['gap'])
  assert.equal(a.open, false)
  assert.doesNotThrow(() => G.merge(a, 'nonsense'))
})
test('all 52 stars are reachable', () => {
  const a = G.ensure({})
  for (let w = 0; w < 13; w++) {
    for (let i = 0; i < 3; i++) { G.add(a.cogs, w, i); G.add(a.notes, w, i) }
    a.build.push(w)
    MACHINES[w].faults.forEach(f => G.add(a.fix, w, f.id))
    MACHINES[w].design.targets.forEach((_, i) => G.add(a.design, w, i))
  }
  a.load = [0, 1, 2, 3, 4]
  assert.equal(G.totalStars(a), 52)
  assert.equal(G.rank(a).en, 'Master Inventor')
})
