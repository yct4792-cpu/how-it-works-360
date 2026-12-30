// The original 195 missions, 13 stories, practice, backup/restore and 100 lab challenges (port of alltest/verify/bonus).
import { launch, PAGE, OUT, ROOT } from './browser.mjs'
import fs from 'node:fs'
const root = ROOT
const mode = process.argv[2] || 'missions', query = process.argv[3] || ''
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, acceptDownloads: true, reducedMotion: 'reduce' })
const err = []
p.on('pageerror', e => { err.push(e.message); console.log('PAGEERR', e.message) })
p.setDefaultTimeout(60000)
await p.addInitScript(() => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.hiw360 = JSON.stringify({ adv: { welcomed: true, quality: 'low' } }) } })
// shorten the run animation in a temporary copy, as the original suite did
const fast = OUT + 'fast.html'
const html = fs.readFileSync(root + 'index.html', 'utf8')
if (!html.includes('?3.35:1.65')) throw new Error('timing marker missing')
fs.writeFileSync(fast, html.replace('?3.35:1.65', '?.001:.001'))
const url = 'file://' + fast + (query ? query : '?play')
await p.goto(url)
await p.waitForTimeout(600)
if (mode === 'missions') {
  for (let i = 0; i < 195; i++) {
    const w = Math.floor((i % 65) / 5)
    const table = [[3, 1, 4, 0, 2], [2, 4, 0, 3, 1], [4, 2, 1, 0, 3], ...Array.from({ length: 10 }, (_, w) => Array.from({ length: 5 }, (_, j) => (w * 3 + 2 + j * 2) % 5))]
    const k = table[w][i % 5]
    await p.evaluate(([i, k]) => {
      const el = id => document.getElementById(id)
      el('journey').click(); el('modes').children[Math.floor(i / 65)].click(); document.querySelectorAll('#routes button')[i % 65].click()
      const broken = (k + 1 + (i % 65) % 4) % 5
      el('choices').children[i < 130 ? k : k - (broken < k ? 1 : 0)].click(); el('launch').click()
    }, [i, k])
    await p.waitForSelector('#launch.win', { state: 'attached' })
    if (i % 40 === 0) console.log('mission', i, 'errors', err.length)
  }
  for (let i = 0; i < 13; i++) await p.evaluate(i => {
    const el = id => document.getElementById(id)
    el('journey').click(); el('modes').children[0].click(); document.querySelectorAll('#routes button')[i * 5].click()
    el('story').click(); el('answers').children[(i * 7 + 1) % 3].click(); el('dlg').close()
  }, i)
  const got = await p.evaluate(() => { const s = JSON.parse(localStorage.hiw360); return [s.badges.length, s.books.length] })
  console.log('badges, stories', got.join(' '), 'errors', err.length, got[0] === 195 && got[1] === 13 ? 'PASS' : 'FAIL')
}
if (mode === 'extras') {
  const drills = await p.evaluate(() => {
    const el = id => document.getElementById(id)
    el('practice').click()
    for (let j = 0; j < 26; j++) {
      if (j === 13) el('hard').click()
      const opts = Array.from(el('drills').children)
      if (new Set(opts.map(b => b.textContent)).size !== 4) throw Error('duplicates')
      for (const b of opts) { b.click(); if (!el('another').hidden) break }
      if (el('another').hidden) throw Error('no solution')
      el('another').click()
    }
    el('dlg').close()
    return JSON.parse(localStorage.hiw360).drills
  })
  console.log('practice drills', drills)
  // adventure progress must travel with the backup
  await p.evaluate(() => { const s = JSON.parse(localStorage.hiw360); s.badges = [0, 1]; s.adv.build = [4]; s.adv.cogs = { 4: [0, 1, 2] }; s.adv.fix = { 4: ['gap'] }; localStorage.hiw360 = JSON.stringify(s) })
  await p.reload(); await p.waitForTimeout(600)
  await p.locator('#journey').click()
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('#exportSave').click()])
  await dl.saveAs(OUT + 'progress.json')
  await p.evaluate(() => localStorage.clear())
  await p.reload(); await p.waitForTimeout(600)
  await p.evaluate(() => document.querySelector('#advDlg')?.close())
  await p.locator('#journey').click()
  await p.locator('#restore').setInputFiles(OUT + 'progress.json')
  await p.waitForFunction(() => JSON.parse(localStorage.hiw360).drills === 26)
  const s = await p.evaluate(() => JSON.parse(localStorage.hiw360))
  console.log('restore', s.badges.join(), s.adv.build.join(), s.adv.cogs[4].join(), s.adv.fix[4].join(), 'errors', err.length)
  await p.locator('#dlg button[aria-label=Close]').click()
  // a rubbish file is refused and changes nothing
  fs.writeFileSync(OUT + 'bad.json', '{"badges":[9999]}')
  p.once('dialog', d => { console.log('refused:', d.message()); d.accept() })
  await p.locator('#journey').click()
  await p.locator('#restore').setInputFiles(OUT + 'bad.json')
  await p.waitForTimeout(500)
  console.log('badges after bad file', await p.evaluate(() => JSON.parse(localStorage.hiw360).badges.join()))
}
if (mode === 'labs') {
  const data = JSON.parse(fs.readFileSync(root + 'source/data.json', 'utf8'))
  const checks = []
  data.forEach((a, i) => [1, 3, 0, 4, 2, 3, 0, 4, 1, 2].forEach(k => {
    const x = a[6][k]
    const v = [60 * 12 / x, x / 2, 2 * x, Math.PI * 2 * x, Math.PI * x, 30 * 10 / x, 2 * x, Math.PI * 2 * Math.sqrt(x / 100 / 9.81), 3 * x, x / 2][i]
    checks.push([k, Math.round(v * 100) / 100])
  }))
  for (const q of ['?lab', '?2dlab']) {
    await p.goto('file://' + root + 'index.html' + q)
    await p.waitForTimeout(400)
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400)
    for (let n = 0; n < 10; n++) {
      await p.evaluate(([n, answers]) => {
        const el = id => document.getElementById(id), click = (sel, i = 0) => document.querySelectorAll(sel)[i].click()
        click('#nav button', 1); click('#list button', 10 * n)
        for (let j = 0; j < 10; j++) {
          const [k, v] = answers[n * 10 + j]
          if (j < 5) {
            el('check').click(); if (!el('feedback').innerText.includes('Try')) throw Error('wrong accepted')
            el('scale').value = k; el('scale').dispatchEvent(new Event('input')); el('check').click()
          } else {
            if (!el('read').textContent.includes('?')) throw Error('answer visible')
            ;[...document.querySelectorAll('#panel .bar .bar button')].find(b => parseFloat(b.textContent) === v).click()
          }
          if (!el('feedback').textContent.includes('✓')) throw Error(n + ' ' + j + ' ' + v)
          if (j < 9) el('next').click()
        }
        el('split').click(); click('#parts button'); el('split').click()
      }, [n, checks])
      await p.waitForTimeout(100)
    }
    console.log(q, 'lab challenges done', await p.evaluate(() => JSON.parse(localStorage.hiw360).done.length), 'errors', err.length)
    for (const [w, h] of [[390, 844], [768, 1024], [1280, 800]]) {
      await p.setViewportSize({ width: w, height: h })
      for (const k of [0, 1, 2]) {
        await p.selectOption('#language', { index: k })
        if (!(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) console.log('OVERFLOW', q, w, k)
      }
    }
    await p.selectOption('#language', { index: 0 })
  }
}
await b.close()
