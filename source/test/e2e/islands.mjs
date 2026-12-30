import { launch, PAGE, OUT } from './browser.mjs'
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const err = []
p.on('pageerror', e => { err.push(e.message); console.log('PAGEERR', e.message) })
p.setDefaultTimeout(90000)
await p.addInitScript(() => { localStorage.hiw360 = JSON.stringify({ adv: { welcomed: true, open: true, seen: { island: true } } }) })
await p.goto(PAGE + '?test')
await p.waitForTimeout(1500)
for (const w of [...Array(13).keys()]) {
  await p.evaluate(w => window.__hiw.open('island', w), w)
  await p.waitForTimeout(2200)
  await p.screenshot({ path: OUT + `i${w}.png` })
}
await p.evaluate(() => { window.__hiw.app.adv.at = 4; window.__hiw.open('map') })
await p.waitForTimeout(3000)
await p.screenshot({ path: OUT + "map-start.png" })
for (const i of [4, 9]) {
  await p.evaluate(i => { const sc = window.__hiw.scene(); sc.goal = i; sc.scroll = i }, i)
  await p.waitForTimeout(2500)
  await p.screenshot({ path: OUT + `map-${i}.png` })
}
console.log('errors', err.length)
await b.close()
