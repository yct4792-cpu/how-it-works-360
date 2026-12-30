import test from 'node:test'
import assert from 'node:assert/strict'
import { A } from '../adventure/content-a.js'
import { B } from '../adventure/content-b.js'
import { C } from '../adventure/content-c.js'
import { MACHINES } from '../adventure/mech.js'

const all = [...A, ...B, ...C]
const zh = /[\u4e00-\u9fff]/
const fields = (line, n, where) => {
  const f = line.split('|')
  assert.equal(f.length, n, where + ': ' + line)
  f.forEach(x => assert.ok(x.trim(), where + ' empty field: ' + line))
  return f
}
test('13 islands, each with the same amount of learning material in two languages', () => {
  assert.equal(all.length, 13)
  all.forEach((c, w) => {
    const at = 'island ' + w
    for (const k of ['name', 'story', 'machine', 'real', 'tryit']) assert.match(fields(c[k], 2, at + ' ' + k)[1], zh)
    assert.equal(c.notes.length, 5, at)
    c.notes.forEach(n => assert.match(fields(n, 2, at)[1], zh))
    assert.equal(c.words.length, 3, at)
    c.words.forEach(n => fields(n, 4, at))
    assert.equal(c.quiz.length, 3, at)
    c.quiz.forEach(q => { const f = fields(q, 10, at + ' quiz'); assert.equal(new Set([f[2], f[4], f[6]]).size, 3, q) })
    fields(c.design, 4, at + ' design')
    assert.ok(c.design.includes('{goal}') || [9, 11].includes(w), at)
  })
})
test('every part and fault of every machine is explained, with nothing extra', () => {
  MACHINES.forEach((m, w) => {
    const c = all[w]
    assert.deepEqual(Object.keys(c.parts).sort(), m.parts.map(p => p.id).sort(), 'parts of island ' + w)
    Object.values(c.parts).forEach(v => fields(v, 4, 'part ' + w))
    assert.deepEqual(Object.keys(c.faults).sort(), m.faults.map(f => f.id).sort(), 'faults of island ' + w)
    Object.values(c.faults).forEach(v => fields(v, 10, 'fault ' + w))
  })
})
