// START_HERE acceptance: Dino Factory in English and Chinese, one right and one wrong answer,
// progress after a reload, the SVG fallback, and the same scene from two angles.
import { launch, PAGE, OUT } from './browser.mjs'
const b = await launch()
for (const query of ['?play', '?play&2d']) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const err = []
  p.on('pageerror', e => err.push(e.message))
  p.setDefaultTimeout(120000)
  await p.goto(PAGE + query)
  await p.evaluate(() => localStorage.clear())
  await p.reload(); await p.waitForTimeout(1500)
  const tag = query.includes('2d') ? 'svg' : 'webgl'
  for (const [lang, name] of [[0, 'en'], [1, 'zh']]) {
    await p.selectOption('#language', { index: lang })
    // Level 1 of island 5 asks for 2 steps: one motor turn is right, three is wrong.
    await p.locator('#journey').click()
    await p.locator('#modes button').nth(0).click()
    await p.locator('#routes button[data-num="20"]').click()
    await p.locator('#choices button').nth(2).click()
    await p.locator('#launch').click()
    await p.waitForFunction(() => !document.querySelector('#launch').disabled)
    const wrong = await p.locator('#hint').innerText()
    const wrongOk = !(await p.locator('#launch.win').count())
    await p.screenshot({ path: OUT + `dino-${tag}-${name}-wrong.png` })
    await p.locator('#choices button').nth(0).click()
    await p.locator('#launch').click()
    await p.waitForSelector('#launch.win', { state: 'attached' })
    await p.screenshot({ path: OUT + `dino-${tag}-${name}-right.png` })
    console.log(tag, name, 'wrong answer refused', wrongOk, '|', wrong.slice(0, 60))
  }
  await p.reload(); await p.waitForTimeout(1500)
  console.log(tag, 'badge kept after reload', await p.evaluate(() => JSON.parse(localStorage.hiw360).badges.includes(20)), 'errors', err.length)
  const toy = await p.locator('#toy').boundingBox()
  await p.locator('#toy').screenshot({ path: OUT + `dino-${tag}-angle1.png` })
  await p.mouse.move(toy.x + 250, toy.y + 150); await p.mouse.down(); await p.mouse.move(toy.x + 130, toy.y + 165, { steps: 8 }); await p.mouse.up()
  await p.waitForTimeout(1500)
  await p.locator('#toy').screenshot({ path: OUT + `dino-${tag}-angle2.png` })
  await p.close()
}
await b.close()
