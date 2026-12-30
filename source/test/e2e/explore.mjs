// Walking, collecting, reading notes and the island buttons, plus a reachability check on all 13 islands.
import { launch, PAGE, OUT, ROOT } from './browser.mjs'
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
const err = []
p.on('pageerror', e => { err.push(e.message); console.log('PAGEERR', e.message, e.stack?.split('\n').slice(0, 4).join(' | ')) })
p.setDefaultTimeout(60000)
await p.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.hiw360 = JSON.stringify({ adv: { welcomed: true, open: true, quality: 'low' } }) } })
await p.goto(PAGE + '?test')
await p.waitForTimeout(800)
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : [...Array(13).keys()]
for (const w of only) {
  await p.evaluate(w => window.__hiw.open('island', w), w)
  await p.waitForTimeout(500)
  // Flood-fill the walkable ground from the start with the game's own collision rule.
  const r = await p.evaluate(() => {
    const sc = window.__hiw.scene(), step = 0.35, seen = new Set(), todo = [[0, 4.2]]
    const key = (x, z) => Math.round(x / step) + ',' + Math.round(z / step)
    seen.add(key(0, 4.2))
    const pts = []
    while (todo.length) {
      const [x, z] = todo.pop(); pts.push([x, z])
      for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
        const nx = x + dx, nz = z + dz
        const [cx, cz] = sc.clampMove(nx, nz)
        if (Math.hypot(cx - nx, cz - nz) > 0.01 || seen.has(key(nx, nz))) continue
        seen.add(key(nx, nz)); todo.push([nx, nz])
      }
    }
    const within = (x, z, r) => pts.some(([px, pz]) => Math.hypot(px - x, pz - z) < r)
    return {
      cogs: sc.cogs.filter(c => !within(c.x, c.z, 0.8)).map(c => c.i),
      signs: sc.signs.filter(s => !within(s.x, s.z, 1.3)).map(s => s.i),
      places: [['machine', -4.7, -0.9, 3.2], ['hut', 4.9, -0.7, 2.8], ['gate', -5.6, 4.2, 2], ['dock', 0, 9.6, 1.8]].filter(([, x, z, r]) => !within(x, z, r)).map(a => a[0]),
    }
  })
  const bad = r.cogs.length || r.signs.length || r.places.length
  // collect every cog and read every note by standing next to them
  for (let i = 0; i < 3; i++) {
    await p.evaluate(i => { const sc = window.__hiw.scene(), c = sc.cogs[i]; sc.target = null; sc.hero.root.position.set(c.x, 0, c.z) }, i)
    await p.waitForFunction(([w, i]) => JSON.parse(localStorage.hiw360).adv.cogs[w]?.includes(i), [w, i])
  }
  for (let i = 0; i < 5; i++) {
    await p.evaluate(i => { const sc = window.__hiw.scene(), s = sc.signs[i]; sc.hero.root.position.set(s.x, 0, s.z + 0.7) }, i)
    await p.waitForFunction(i => !document.querySelector('#act').hidden && document.querySelector('#act').textContent.includes('note ' + (i + 1)), i)
    await p.locator('#act').click()
    await p.locator('#gotit').click()
  }
  const a = await p.evaluate(w => { const x = JSON.parse(localStorage.hiw360).adv; return [x.cogs[w].length, x.notes[w].length] }, w)
  console.log('island', w, 'reachable', bad ? JSON.stringify(r) : 'all', 'cogs', a[0], 'notes', a[1], 'errors', err.length)
}
await b.close()
