import test from 'node:test'
import assert from 'node:assert/strict'
import * as M from '../adventure/mech.js'

test('a lower hill is crossed and a higher one sends the cart back', () => {
  for (const h of M.HILLS) {
    const reached = Math.max(...Array.from({ length: 70 }, (_, i) => M.ride(h, i * 0.1)))
    assert.equal(reached >= 1, M.crosses(h), `hill ${h} reached ${reached}`)
    if (!M.crosses(h)) assert.ok(reached < 0.66)
  }
})
test('stored and moving energy always add to the same total', () => {
  for (let at = 0; at <= M.DROP; at++) {
    const e = M.coaster(7, at)
    assert.ok(Math.abs(e.stored + e.moving - 1) < 1e-9)
  }
  assert.equal(M.coaster(7, 0).speed, 14)
})
