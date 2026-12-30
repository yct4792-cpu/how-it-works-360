// Play through the workshop of one or more islands like a child would, by tapping buttons.
import { launch, PAGE, OUT, ROOT } from './browser.mjs'
const worlds = (process.argv[2] || '4').split(',').map(Number)
const shots = process.argv[3] === 'shots'
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
const err = []
p.on('pageerror', e => { err.push(e.message); console.log('PAGEERR', e.message, e.stack?.split('\n').slice(0, 4).join(' | ')) })
p.on('console', m => m.type() === 'error' && console.log('console', m.text().slice(0, 300)))
p.setDefaultTimeout(30000)
await p.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.hiw360 = JSON.stringify({ adv: { welcomed: true, open: true, quality: 'low', seen: { island: true } } }) } })
await p.goto(PAGE)
await p.waitForTimeout(800)
const shot = async n => { if (shots) { await p.waitForTimeout(1200); await p.screenshot({ path: OUT + `${n}.png` }) } }
const adv = () => p.evaluate(() => JSON.parse(localStorage.hiw360).adv)
const panelText = () => p.locator('#advPanel').innerText()
for (const w of worlds) {
  const t0 = Date.now()
  await p.locator(`#tabs [data-tab=map]`).click()
  await p.locator(`.pin[data-pin="${w}"]`).evaluate(el => el.click())
  await p.waitForFunction(() => !document.querySelector('[data-go=bench][disabled]'))
  await p.locator('[data-go=bench]').click()
  await p.waitForSelector('#advPanel [data-part]')
  await shot(`b${w}-build0`)
  // wrong order is refused
  const ids = await p.locator('#advPanel .tray [data-part]').evaluateAll(a => a.map(x => x.dataset.part))
  let fitted = 0
  for (let pass = 0; pass < 14; pass++) {
    const left = await p.locator('#advPanel .tray [data-part]').evaluateAll(a => a.map(x => x.dataset.part))
    if (!left.length) break
    for (const id of left) {
      const btn = p.locator(`#advPanel .tray [data-part="${id}"]`)
      if (!(await btn.count())) continue
      await btn.click()
      if (pass === 0 && fitted === 1) await shot(`b${w}-ghost`)
      await p.locator('#advPanel [data-act=fit]').click()
      if (!(await p.locator(`#advPanel .tray [data-part="${id}"]`).count())) fitted++
    }
  }
  if (fitted !== ids.length) console.log('BUILD INCOMPLETE', w, fitted, ids.length)
  await shot(`b${w}-built`)
  // take apart: remove everything that can be removed
  await p.locator('[data-mode=apart]').click()
  await p.locator('[data-act=explode]').evaluate(el => { el.value = 100; el.dispatchEvent(new Event('input', { bubbles: true })) })
  await shot(`b${w}-apart`)
  await p.locator('[data-act=explode]').evaluate(el => { el.value = 0; el.dispatchEvent(new Event('input', { bubbles: true })) })
  for (let pass = 0; pass < 12; pass++) {
    const have = await p.locator('#advPanel .tray [data-part]').evaluateAll(a => a.map(x => x.dataset.part))
    if (!have.length) break
    for (const id of have) {
      const btn = p.locator(`#advPanel .tray [data-part="${id}"]`)
      if (!(await btn.count())) continue
      await btn.click()
      await p.locator('#advPanel [data-act=remove]').click()
    }
  }
  if (await p.locator('#advPanel .tray [data-part]').count()) console.log('APART INCOMPLETE', w)
  await p.locator('[data-act=putback]').click()
  // fix both cases, trying a wrong part and a wrong repair first
  await p.locator('[data-mode=fix]').click()
  for (let i = 0; i < 2; i++) {
    await p.locator(`[data-fault="${i}"]`).click()
    await shot(`b${w}-fault${i}`)
    const parts = await p.locator('#advPanel .tray [data-part]').evaluateAll(a => a.map(x => x.dataset.part))
    let wrong = 0
    for (const id of parts) {
      await p.locator(`#advPanel .tray [data-part="${id}"]`).click()
      if (await p.locator('[data-fix]').count()) break
      wrong++
    }
    if (!(await p.locator('[data-fix]').count())) console.log('NO SUSPECT', w, i)
    await p.locator('[data-fix="1"]').click()
    await p.locator('[data-fix="0"]').click()
    if (i === 0) await shot(`b${w}-fixed`)
  }
  // design: a wrong answer then the right one on every level
  await p.locator('[data-mode=design]').click()
  const levels = Math.max(1, await p.locator('[data-level]').count())
  for (let l = 0; l < levels; l++) {
    if (levels > 1) await p.locator(`[data-level="${l}"]`).click()
    const n = await p.locator('[data-choice]').count()
    let solved = false, wrongSeen = false
    for (let c = 0; c < n && !solved; c++) {
      await p.locator(`[data-choice="${c}"]`).click()
      await p.locator('[data-act=test]').click()
      await p.waitForFunction(() => !/Testing|测试中/.test(document.querySelector('#advPanel .say').textContent), null, { timeout: 60000 })
      const done = (await adv()).design[w] || []
      solved = done.includes(l)
      if (!solved) wrongSeen = true
    }
    if (!solved) console.log('DESIGN UNSOLVED', w, l)
    if (l === 0) await shot(`b${w}-design`)
  }
  if (w === 12) {
    await p.locator('[data-mode=load]').click()
    for (let l = 0; l < 5; l++) {
      await p.locator(`[data-load="${l}"]`).click()
      const riders = [[1, 1], [1, 1, 1], [2, 2, 1, 1], [2, 1, 2, 1, 2, 1], [2, 2, 2, 1, 1, 1]][l]
      // search seatings that balance, in the order the queue hands riders out
      const find = (rs, slots) => {
        if (!rs.length) { let x = 0, y = 0; slots.forEach((s, i) => { x += s.w * Math.cos(i * Math.PI / 3); y += s.w * Math.sin(i * Math.PI / 3) }); return Math.hypot(x, y) < 0.001 ? [] : null }
        for (let i = 0; i < 6; i++) if (!slots[i].w) { slots[i].w = rs[0]; const r = find(rs.slice(1), slots); slots[i].w = 0; if (r) return [i, ...r] }
        return null
      }
      const seats = find(riders, Array.from({ length: 6 }, () => ({ w: 0 })))
      for (const i of seats) await p.locator(`[data-seat="${i}"]`).click()
      await p.locator('[data-act=ride]').click()
      if (l === 3) await shot(`b${w}-seats`)
    }
    if ((await adv()).load.length !== 5) console.log('LOAD INCOMPLETE', (await adv()).load)
  }
  const a = await adv()
  const got = [a.build.includes(w), (a.fix[w] || []).length === 2, (a.design[w] || []).length >= 1]
  console.log('island', w, 'build/fix/design', got.join(','), 'errors', err.length, ((Date.now() - t0) / 1000).toFixed(0) + 's')
}
// progress survives a reload
const before = JSON.stringify(await adv())
await p.reload(); await p.waitForTimeout(800)
const after = await adv()
console.log('persisted after reload:', JSON.stringify(after.build) === JSON.stringify(JSON.parse(before).build), 'stars', await p.locator('#advStars').innerText(), 'errors', err.length)
await b.close()
