// The no-WebGL path (?2d): list map, island page, SVG workshop, a mission.
import { launch, PAGE, OUT, ROOT } from './browser.mjs'
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
const err = []
p.on('pageerror', e => { err.push(e.message); console.log('PAGEERR', e.message, e.stack?.split('\n').slice(0, 4).join(' | ')) })
p.setDefaultTimeout(90000)
await p.goto(PAGE + '?2d')
await p.waitForTimeout(1500)
await p.click('#advDlg [data-lang="1"]')
await p.screenshot({ path: OUT + 'flat-map.png' })
await p.click('[data-flat="island:4"]')
for (let i = 0; i < 3; i++) await p.click(`[data-cog="${i}"]`)
for (let i = 0; i < 3; i++) await p.click(`[data-note="${i}"]`)
await p.screenshot({ path: OUT + 'flat-island.png' })
await p.click('[data-flat="bench:4"]')
for (let pass = 0; pass < 10; pass++) {
  const left = await p.locator('#advPanel .tray [data-part]').evaluateAll(a => a.map(x => x.dataset.part))
  if (!left.length) break
  for (const id of left) {
    const btn = p.locator(`#advPanel .tray [data-part="${id}"]`)
    if (!(await btn.count())) continue
    await btn.click(); await p.locator('#advPanel [data-act=fit]').click()
  }
}
await p.waitForTimeout(1500)
await p.screenshot({ path: OUT + 'flat-bench.png' })
const a = await p.evaluate(() => JSON.parse(localStorage.hiw360).adv)
console.log('flat stars: build', a.build.includes(4), 'cogs', a.cogs[4]?.length, 'notes', a.notes[4]?.length)
await p.click('#tabs [data-tab=play]')
await p.waitForTimeout(800)
await p.screenshot({ path: OUT + 'flat-play.png' })
console.log('flat errors', err.length)
await b.close()
