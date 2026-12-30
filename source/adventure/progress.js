// Adventure progress, kept inside the existing save (localStorage.hiw360) under `adv`.
// Pure functions so they can be tested without a browser.
import { MACHINES, LOADING_LEVELS } from './mech.js'

// The order the boat visits the islands.
export const JOURNEY = [4, 0, 1, 2, 5, 7, 8, 3, 6, 9, 11, 12, 10]
export const RANKS = [
  { at: 0, en: 'New Explorer', zh: '新手探险家' },
  { at: 6, en: 'Tinkerer', zh: '小巧手' },
  { at: 14, en: 'Mechanic', zh: '机械师' },
  { at: 28, en: 'Engineer', zh: '工程师' },
  { at: 42, en: 'Master Inventor', zh: '发明大师' },
]
export const OUTFITS = [
  { at: 0, en: 'Sunny', zh: '阳光黄', coat: 0xffb12e, cap: 0xf4513b },
  { at: 6, en: 'Ocean', zh: '海洋蓝', coat: 0x2b8fe0, cap: 0x17365f },
  { at: 14, en: 'Forest', zh: '森林绿', coat: 0x35a96b, cap: 0x215c46 },
  { at: 28, en: 'Berry', zh: '莓果紫', coat: 0x8a62e8, cap: 0xf06aa0 },
  { at: 42, en: 'Gold', zh: '金牌款', coat: 0xf2c237, cap: 0x26345c },
]
export const COGS = 3, SIGNS = 5, SIGNS_FOR_STAR = 3, QUIZ = 3

export function fresh() {
  return { cogs: {}, notes: {}, build: [], fix: {}, design: {}, quiz: {}, load: [], open: false, outfit: 0, at: JOURNEY[0], seen: {}, welcomed: false, theme: 'light', quality: 'auto', sound: true, calm: false }
}
export function ensure(save) {
  const a = save.adv && typeof save.adv === 'object' ? save.adv : {}
  save.adv = { ...fresh(), ...a }
  return save.adv
}
const list = (map, w) => map[w] || []
export function add(map, w, v) {
  map[w] ??= []
  if (map[w].includes(v)) return false
  map[w].push(v)
  return true
}

export function steps(adv, w) {
  const m = MACHINES[w]
  return {
    explore: list(adv.cogs, w).length >= COGS && list(adv.notes, w).length >= SIGNS_FOR_STAR,
    build: adv.build.includes(w),
    fix: list(adv.fix, w).length >= m.faults.length,
    design: list(adv.design, w).length >= m.design.targets.length && (w !== 12 || adv.load.length >= LOADING_LEVELS.length),
  }
}
export const stars = (adv, w) => Object.values(steps(adv, w)).filter(Boolean).length
export const totalStars = adv => JOURNEY.reduce((n, w) => n + stars(adv, w), 0)
export const rank = adv => [...RANKS].reverse().find(r => totalStars(adv) >= r.at)
export const outfitOpen = (adv, i) => totalStars(adv) >= OUTFITS[i].at

// An island opens after two stars on the one before. Islands a player already played stay open.
export function unlocked(adv, w, badges = []) {
  const i = JOURNEY.indexOf(w)
  if (adv.open || i === 0) return true
  if (stars(adv, w) > 0) return true
  if (badges.some(b => Math.floor((b % 65) / 5) === w)) return true
  return stars(adv, JOURNEY[i - 1]) >= 2
}

const ints = (v, max) => Array.isArray(v) && v.every(n => Number.isInteger(n) && n >= 0 && n < max)

// Merge a backup into the current progress. Anything unexpected in the file is dropped.
export function merge(adv, other) {
  if (!other || typeof other !== 'object') return adv
  const union = (a, b) => [...new Set([...a, ...b])]
  if (ints(other.build, 13)) adv.build = union(adv.build, other.build)
  if (ints(other.load, LOADING_LEVELS.length)) adv.load = union(adv.load, other.load)
  for (let w = 0; w < 13; w++) {
    for (const [key, max] of [['cogs', COGS], ['notes', SIGNS], ['quiz', QUIZ], ['design', MACHINES[w].design.targets.length]]) {
      const v = other[key]?.[w]
      if (ints(v, max)) adv[key][w] = union(list(adv[key], w), v)
    }
    const f = other.fix?.[w]
    if (Array.isArray(f)) {
      const ok = f.filter(id => MACHINES[w].faults.some(x => x.id === id))
      if (ok.length) adv.fix[w] = union(list(adv.fix, w), ok)
    }
  }
  return adv
}
