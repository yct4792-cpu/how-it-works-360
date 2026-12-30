// The Engineer's Journal: everything learned, island by island, in the chosen language.
import * as G from './progress.js'
import * as K from './mech.js'

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

export function journalHTML(app) {
  const { adv, content } = app, tr = (a, b) => app.tr(a, b)
  const pair = (line, i = 0) => { const f = line.split('|'); return esc(tr(f[i], f[i + 1])) }
  const total = G.totalStars(adv), rank = G.rank(adv), next = G.RANKS.find(r => r.at > total)
  let h = `<section class="card rank"><small>${tr('Your rank', '你的等级')}</small><h1>${tr(rank.en, rank.zh)}</h1>
    <div class="bar2"><i style="width:${(total / 52) * 100}%"></i></div>
    <p>★ ${total} / 52${next ? ' · ' + tr(`${next.at - total} more to ${next.en}`, `再得${next.at - total}颗星升为${next.zh}`) : ''}</p></section>`
  h += `<section class="card"><h2>${tr('Pip’s outfits', 'Pip 的服装')}</h2><div class="row">${G.OUTFITS.map((o, i) => {
    const open = G.outfitOpen(adv, i)
    return `<button data-outfit="${i}" class="${adv.outfit === i ? 'on' : ''}" ${open ? '' : 'disabled'}><i class="swatch" style="background:#${o.coat.toString(16).padStart(6, '0')}"></i>${open ? tr(o.en, o.zh) : '★' + o.at}</button>`
  }).join('')}</div></section>`
  h += `<h2 class="jhead">${tr('Island field guide', '岛屿图鉴')}</h2>`
  for (const w of G.JOURNEY) {
    const c = content[w], n = G.stars(adv, w), s = G.steps(adv, w), m = K.machineFor(w)
    const read = adv.notes[w] || [], quiz = adv.quiz[w] || []
    const goals = [[s.explore, tr(`Explore: 3 cogs, ${G.SIGNS_FOR_STAR} signs`, `探索：3个齿轮、${G.SIGNS_FOR_STAR}块路牌`)], [s.build, tr('Build the machine', '组装机器')], [s.fix, tr('Solve both repair cases', '解决两个故障')], [s.design, tr('Pass the design challenge', '通过设计挑战')]]
    const open = app.openEntry === w
    h += `<details class="card isle" data-isle="${w}" ${open ? 'open' : ''}><summary><b>${pair(c.name)}</b><span aria-label="${n} ${tr('stars', '颗星')}">${'★'.repeat(n)}${'☆'.repeat(4 - n)}</span></summary>`
    h += `<p>${pair(c.story)}</p><ul class="goals">${goals.map(([ok, t]) => `<li class="${ok ? 'ok' : ''}">${ok ? '★' : '○'} ${t}</li>`).join('')}</ul>`
    h += `<h3>${pair(c.machine)}</h3><dl>${m.parts.map(p => `<dt>${pair(c.parts[p.id])}</dt><dd>${pair(c.parts[p.id], 2)}</dd>`).join('')}</dl>`
    h += `<h3>${tr('Field notes', '探索笔记')} ${read.length}/${G.SIGNS}</h3><ol>${c.notes.map((note, i) => read.includes(i) ? `<li>${pair(note)}</li>` : `<li class="hidden">${tr(`Find sign ${i + 1} on the island to unlock.`, `在岛上找到${i + 1}号路牌解锁。`)}</li>`).join('')}</ol>`
    h += `<h3>${tr('Engineer words', '工程词汇')}</h3><dl>${c.words.map(x => { const f = x.split('|'); return `<dt>${app.lang() === 0 ? esc(f[0]) : app.lang() === 1 ? esc(f[1]) : esc(f[0] + ' · ' + f[1])}</dt><dd>${esc(tr(f[2], f[3]))}</dd>` }).join('')}</dl>`
    h += `<h3>${tr('Think it through', '想一想')} ${quiz.length}/3</h3>`
    c.quiz.forEach((q, i) => {
      const f = q.split('|'), solved = quiz.includes(i)
      const order = [[0, 1, 2], [1, 2, 0], [2, 0, 1]][(w + i) % 3]
      h += `<div class="quiz"><p><b>${esc(tr(f[0], f[1]))}</b></p>${order.map(k => `<button data-quiz="${w}-${i}-${k}" class="${solved && k === 0 ? 'right' : ''}" ${solved ? 'disabled' : ''}>${esc(tr(f[2 + k * 2], f[3 + k * 2]))}</button>`).join('')}<p class="why" role="status">${solved ? '★ ' + esc(tr(f[8], f[9])) : ''}</p></div>`
    })
    h += `<h3>${tr('In the real world', '现实中的应用')}</h3><p>${pair(c.real)}</p><h3>${tr('Try it at home (with a grown-up)', '在家试试（请大人陪同）')}</h3><p>${pair(c.tryit)}</p></details>`
  }
  h += `<section class="card"><h2>${tr('Keep your progress', '保存进度')}</h2><p>${tr('Progress stays in this browser. Save a copy before changing phones.', '进度保存在本浏览器。换手机前先导出一份。')}</p><div class="row"><button data-act="export">${tr('Save a copy', '导出进度')}</button><button data-act="import">${tr('Restore progress', '导入进度')}</button></div><input type="file" id="advFile" accept=".json" hidden></section>`
  h += `<p class="fine">${tr('Machines are simplified classroom models. Sizes and speeds are chosen so you can see them move.', '机器是简化的教学模型，尺寸和速度为便于观察而设定。')}</p>`
  return h
}
