// Small synthesised sound effects. Nothing is downloaded.
let ctx = null
export const sound = { on: true }
const PATTERNS = {
  tap: [[520, 0, 0.05, 'triangle']],
  fit: [[300, 0, 0.07, 'square'], [600, 0.05, 0.09, 'triangle']],
  cog: [[880, 0, 0.08, 'sine'], [1320, 0.07, 0.16, 'sine']],
  win: [[523, 0, 0.14, 'triangle'], [659, 0.11, 0.14, 'triangle'], [784, 0.22, 0.16, 'triangle'], [1047, 0.34, 0.34, 'triangle']],
  no: [[220, 0, 0.12, 'sine'], [175, 0.11, 0.18, 'sine']],
  sail: [[392, 0, 0.18, 'sine'], [494, 0.16, 0.22, 'sine']],
}
export function play(name) {
  if (!sound.on) return
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
    for (const [f, at, len, type] of PATTERNS[name] || []) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at
      o.type = type; o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(type === 'square' ? 0.04 : 0.11, t + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, t + len)
      o.connect(g).connect(ctx.destination)
      o.start(t); o.stop(t + len + 0.02)
    }
  } catch { /* audio is optional */ }
}
