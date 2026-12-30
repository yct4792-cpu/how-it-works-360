// Drag-and-snap, guided tour, hill lab, settings, languages, sizes, joystick, keys and tap-to-walk.
import { launch, PAGE, OUT, ROOT } from './browser.mjs'
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
const err = []
p.on('pageerror', e => { err.push(e.message); console.log('PAGEERR', e.message, e.stack?.split('\n').slice(0, 4).join(' | ')) })
p.on('console', m => m.type() === 'error' && console.log('console', m.text().slice(0, 300)))
p.setDefaultTimeout(60000)
const ok = (name, v) => console.log(v ? 'PASS' : 'FAIL', name)
const shot = async n => { await p.waitForTimeout(1500); await p.screenshot({ path: OUT + `${n}.png` }) }
await p.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.hiw360 = JSON.stringify({ adv: { welcomed: true, open: true, quality: 'low', seen: { island: true } } }) } })
await p.goto(PAGE + '?test')
await p.waitForTimeout(1000)

// drag a gear from the tray to its ghost
await p.evaluate(() => window.__hiw.open('bench', 4))
await p.waitForSelector('#advPanel .tray [data-part="motor"]')
for (const id of ['motor', 'pinion']) {
  const from = await p.locator(`#advPanel .tray [data-part="${id}"]`).boundingBox()
  await p.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await p.mouse.down()
  await p.mouse.move(from.x + 30, from.y - 80, { steps: 4 })
  await p.waitForTimeout(500)
  const to = await p.evaluate(() => { const sc = window.__hiw.scene(), r = document.querySelector('#advStage').getBoundingClientRect(); const s = sc.screenOf(sc.slot, { w: r.width, h: r.height }); return { x: r.left + s.x, y: r.top + s.y } })
  await p.mouse.move(to.x, to.y, { steps: 6 })
  if (id === 'pinion') await shot('x-drag')
  await p.mouse.up()
  await p.waitForTimeout(400)
  ok('drag snaps ' + id, !(await p.locator(`#advPanel .tray [data-part="${id}"]`).count()))
}
// dropping far from the slot must not fit
{
  const from = await p.locator('#advPanel .tray [data-part="leggear"]').boundingBox()
  await p.mouse.move(from.x + 20, from.y + 20); await p.mouse.down()
  await p.mouse.move(30, 140, { steps: 6 }); await p.mouse.up()
  await p.waitForTimeout(300)
  ok('drop away from slot is refused', !!(await p.locator('#advPanel .tray [data-part="leggear"]').count()))
}
// guided tour
await p.evaluate(() => { window.__hiw.app.adv.build = [4]; window.__hiw.open('bench', 4) })
await p.locator('[data-mode=apart]').click()
await p.locator('[data-act=tour]').click()
await p.waitForFunction(() => /1\/8|1\/7/.test(document.querySelector('#advPanel .say').textContent))
await p.waitForFunction(() => /3\//.test(document.querySelector('#advPanel .say').textContent), null, { timeout: 90000 })
await shot('x-tour')
await p.locator('[data-act=tour]').click()
ok('tour starts, moves on and stops', !(await p.evaluate(() => window.__hiw.scene().tour)))
await p.locator('[data-act=explode]').evaluate(el => { el.value = 100; el.dispatchEvent(new Event('input', { bubbles: true })) })
await p.waitForTimeout(2500)
await shot('x-explode')
// tap a part directly on the machine
{
  await p.locator('[data-act=explode]').evaluate(el => { el.value = 0; el.dispatchEvent(new Event('input', { bubbles: true })) })
  await p.waitForTimeout(2500)
  const at = await p.evaluate(() => { const sc = window.__hiw.scene(), r = document.querySelector('#advStage').getBoundingClientRect(); const c = sc.view.center('leggear'); c.y += 0.68; c.z += 0.1; const s = sc.screenOf(c, { w: r.width, h: r.height }); return { x: r.left + s.x, y: r.top + s.y } })
  await p.mouse.click(at.x, at.y)
  await p.waitForTimeout(500)
  ok('tapping the 3D part selects it', !!(await p.locator('#advPanel .info b').count()))
}
// hill lab
await p.evaluate(() => window.__hiw.open('bench', 3))
await p.locator('[data-mode=hills]').click()
for (const h of [7, 12]) {
  await p.locator(`[data-hill="${h}"]`).click()
  await p.locator('[data-act=roll]').click()
  await p.waitForFunction(() => !/Rolling/.test(document.querySelector('#advPanel .say').textContent), null, { timeout: 120000 })
  const said = await p.locator('#advPanel .say').innerText()
  ok('hill ' + h + ': ' + said, h < 10 ? /made it/.test(said) : /rolled back/.test(said))
  if (h === 7) { await p.locator('#advPanel').evaluate(e => e.scrollIntoView()); await shot('x-hills') }
}
// settings: night look, sound, open all
await p.locator('#advGear').click()
await shot('x-settings')
await p.locator('[data-set="theme:dark"]').click()
ok('night look', !(await p.evaluate(() => document.body.classList.contains('light'))))
await p.locator('[data-set="theme:light"]').click()
await p.locator('[data-set="sound:false"]').click()
ok('sound off saved', await p.evaluate(() => JSON.parse(localStorage.hiw360).adv.sound === false))
await p.locator('#advDlg .x').click()
// journal quiz: wrong then right
await p.locator('#advStars').click()
await p.locator('details[data-isle="4"] summary').click()
await p.locator('[data-quiz="4-0-1"]').click()
await p.locator('[data-quiz="4-0-0"]').click()
ok('quiz answer saved', await p.evaluate(() => JSON.parse(localStorage.hiw360).adv.quiz[4]?.includes(0)))
await shot('x-journal')
// languages and widths: nothing may scroll sideways
for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1280, 800]]) {
  await p.setViewportSize({ width: w, height: h })
  for (const lang of [0, 1, 2]) {
    await p.selectOption('#language', { index: lang })
    for (const tab of ['map', 'island', 'bench', 'play', 'journal']) {
      await p.locator(`#tabs [data-tab=${tab}]`).click()
      await p.waitForTimeout(250)
      const bad = await p.evaluate(() => {
        const over = document.documentElement.scrollWidth - innerWidth
        const tabs = [...document.querySelectorAll('#tabs button')].filter(b => { const r = b.getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !b.contains(el) })
        return over > 1 || tabs.length ? `overflow ${over} covered ${tabs.length}` : ''
      })
      if (bad) console.log('FAIL layout', w, lang, tab, bad)
      if (lang === 2 && w === 320) await shot('x-small-' + tab)
      if (lang === 1 && w === 1280 && (tab === 'bench' || tab === 'island' || tab === 'map')) await shot('x-wide-' + tab)
    }
  }
}
ok('layout checked', true)
// joystick, keyboard and tap to walk
await p.setViewportSize({ width: 390, height: 844 })
await p.selectOption('#language', { index: 0 })
await p.evaluate(() => window.__hiw.open('island', 4))
const pos = () => p.evaluate(() => { const v = window.__hiw.scene().hero.root.position; return [v.x, v.z] })
const moved = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1])
let a0 = await pos()
const st = await p.locator('#stick').boundingBox()
await p.mouse.move(st.x + st.width / 2, st.y + st.height / 2); await p.mouse.down()
await p.mouse.move(st.x + st.width, st.y + st.height / 2, { steps: 3 })
await p.waitForTimeout(2500)
await p.mouse.up()
let a1 = await pos()
ok('joystick walks right ' + moved(a0, a1).toFixed(1), a1[0] - a0[0] > 0.5)
await p.keyboard.down('ArrowUp'); await p.waitForTimeout(2500); await p.keyboard.up('ArrowUp')
let a2 = await pos()
ok('arrow key walks up ' + moved(a1, a2).toFixed(1), a1[1] - a2[1] > 0.5)
await p.mouse.click(120, 470); await p.waitForTimeout(2500)
ok('tap walks ' + moved(a2, await pos()).toFixed(1), moved(a2, await pos()) > 0.4)
console.log('errors', err.length)
await b.close()
