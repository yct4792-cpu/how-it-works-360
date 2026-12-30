import { launch, PAGE, OUT } from './browser.mjs'
const b = await launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
p.setDefaultTimeout(90000)
await p.addInitScript(() => { localStorage.hiw360 = JSON.stringify({ adv: { welcomed: true, open: true, seen: { island: true } } }) })
await p.addInitScript(() => {
  // count GPU draw calls per frame
  window.__calls = 0; window.__tris = 0
  for (const C of [WebGL2RenderingContext]) for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const f = C.prototype[n]
    C.prototype[n] = function (...a) { window.__calls++; const count = n.startsWith('drawElements') ? a[1] : a[2]; window.__tris += (count / 3) * (n.endsWith('Instanced') ? a[a.length - 1] : 1); return f.apply(this, a) }
  }
})
await p.goto(PAGE + '?test')
await p.waitForTimeout(1500)
const measure = async name => {
  await p.waitForTimeout(1500)
  const r = await p.evaluate(() => new Promise(done => { let frames = 0; requestAnimationFrame(() => { window.__calls = 0; window.__tris = 0; const t = performance.now(); const f = () => { frames++; if (performance.now() - t < 4000) requestAnimationFrame(f); else done({ calls: Math.round(window.__calls / frames), tris: Math.round(window.__tris / frames), fps: +(frames / 4).toFixed(1) }) }; requestAnimationFrame(f) }) }))
  console.log(name, JSON.stringify(r))
}
await measure('map')
for (const w of [4, 12, 7]) { await p.evaluate(w => window.__hiw.open('island', w), w); await measure('island ' + w) }
await p.evaluate(() => window.__hiw.open('bench', 4)); await measure('bench 4')
await p.evaluate(() => window.__hiw.open('bench', 12)); await measure('bench 12')
await p.locator('#tabs [data-tab=play]').click(); await measure('mission view')
await b.close()
