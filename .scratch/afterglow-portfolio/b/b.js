import { main, more, jobs, me, links } from '../shared/work.js'
import { $, $$, clamp, ease, io, lerp, out, place, pointer, run, span, top } from '../shared/kit.js'
const dark = ['shift-dark', 'soc-cis', 'cloud-dark', 'rag-vault']
$('.wins').innerHTML = main.map((w, i) => `<div class="win"><img src="../shared/shots/${dark[i]}.webp" alt="Screenshot of ${w.name}"></div>`).join('')
$('.texts').innerHTML = main.map(w => `<div class="txt"><h2>${w.name}</h2><p>${w.line}</p><ul>${w.facts.map(f => `<li>${f}</li>`).join('')}</ul><div class="acts">${links(w).map(([a, b], i) => `<a class="btn${i ? ' alt' : ''}" href="${b}">${a}</a>`).join('')}</div></div>`).join('')
$('.jobs').innerHTML = jobs.map(j => `<article data-in><h3>${j.role}</h3><p>${j.line}</p><small>${j.when}</small></article>`).join('')
$('.more').innerHTML = more.map((w, i) => `<a data-in="${i}" href="${w.github || w.demo}"><h3>${w.name}</h3><p>${w.line}</p></a>`).join('')
$('.end .acts').innerHTML = `<a class="btn" href="mailto:${me.email}">Email me</a><a class="btn alt" href="${me.linkedin}">LinkedIn</a><a class="btn alt" href="${me.github}">GitHub</a>`
$('.big').innerHTML = $('.big').textContent.split(' ').map(w => `<span>${w}</span>`).join(' ')
await Promise.all($$('img').map(i => i.decode().catch(() => 0)))
const wins = $$('.win'), txts = $$('.txt'), show = $('.show'), words = $$('.big span'), fig = $('.me'), END = 4.6
// where each window floats around the portrait: centre x, centre y, width, turn, tilt, depth
const float = [[.165, .665, .265, 24, 3, 60], [.838, .655, .265, -24, 3, 40], [.893, .30, .19, -20, -4, -120], [.107, .31, .19, 20, -4, -140]]
const floatS = [[.13, .60, .5, 24, 3, 0], [.88, .63, .5, -24, 3, 0], [.88, .455, .36, -18, -3, -100], [.12, .455, .36, 18, -3, -120]]
let sy = 0
run((now, k, snap) => {
  const W = innerWidth, H = innerHeight, small = W < 760; sy = snap ? top() : lerp(sy, top(), Math.min(1, k * 1.8))
  const p = sy / H, t = snap ? 9 : (now - (window.T0 ||= now)) / 1000, px = pointer.x, py = pointer.y
  $('header').classList.toggle('on', p > 5.2)
  const go = span(p, .08, 1.0, io)
  $('.hi').style.opacity = (1 - span(p, .06, .42)) * span(t, .1, .9); $('.hi').style.transform = `translateY(${-go * 130 + (1 - out(t / 1.2)) * 40}px)`
  const g = $('.go.acts'); g.style.opacity = (1 - span(p, .04, .3)) * span(t, 1, 1.6); g.style.pointerEvents = p > .3 ? 'none' : 'auto'
  fig.style.transform = `translate3d(${px * 12}px,${go * H * .74 + (1 - out((t - .15) / 1.3)) * 160 + py * 5}px,0) scale(${1 + go * .12})`; fig.style.opacity = span(t, .1, .7)
  $('.fade').style.opacity = 1 - go * .6; $('.glow').style.opacity = lerp(1, .42, go) * span(t, 0, 1.2)
  // the deck: 0 on top, the rest waiting behind it
  const d = clamp((p - 1.15) / .92, 0, 3), i = Math.min(2, Math.floor(d)), f = io((d - i - .38) / .62), pos = d >= 3 ? 3 : i + f
  const bw = wins[0].offsetWidth, bh = wins[0].offsetHeight, DW = small ? W * .88 : Math.min(W * .56, H * 1.18), DX = small ? W * .5 : W - 52 - DW / 2, DY = small ? H * .30 : H * .535
  wins.forEach((el, n) => {
    const a = (small ? floatS : float)[n], e = out((t - .35 - n * .12) / 1.3), bob = Math.sin(t * .8 + n * 1.7) * 7 * (1 - go), r = n - pos
    const fx = a[0] * W + (a[0] - .5) * (1 - e) * W * .5 - px * (a[5] > 0 ? 26 : 13), fy = a[1] * H + bob - py * (a[5] > 0 ? 16 : 8), fs = a[2] * W / bw
    const q = Math.max(0, r), gone = clamp(-r)
    const x = DX - gone * W * .16 + px * -6, y = DY - q * (small ? 15 : 27) - gone * H * 1.22, s = DW / bw * .945 ** q * (1 + gone * .04)
    // each window leaves its place a little after the one before
    const m = io((p - .1 - (3 - n) * .055) / .86), X = lerp(fx, x, m), Y = lerp(fy, y, m), S = lerp(fs, s, m), ry = lerp(a[3] - px * 5, -px * 2.5, m), rx = lerp(a[4] + py * 4, py * 2 + gone * 14, m), rz = -gone * 5, z = lerp(a[5], -q * 6, m)
    el.style.transform = `translate3d(${X}px,${Y}px,${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${S}) translate(${-bw / 2}px,${-bh / 2}px)`
    el.style.opacity = clamp(e * 1.5) * (q > 2.6 ? 1 - m : 1) * (1 - span(gone, .85, 1)); el.style.zIndex = m > .25 ? 10 - n : a[5] > 0 ? 3 : 1
    el.style.setProperty('--d', lerp(0, clamp(q * .3, 0, .6), m)); el.style.visibility = gone >= 1 ? 'hidden' : 'visible'
  })
  txts.forEach((el, n) => { const r = n - pos, o = (1 - span(Math.abs(r), .12, .46)) * span(p, .82, 1.12); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${r * 90 + (1 - span(p, .8, 1.15, out)) * 50}px)` })
  const b = $('.big').getBoundingClientRect(), u = (H * .86 - b.top) / (b.height + H * .28); words.forEach((w, n) => { w.style.opacity = .2 + .8 * clamp(u * (words.length + 8) - n, 0, 1) })
  const ei = $('.end img'), eb = $('.end').getBoundingClientRect(); ei.style.transform = `translate(${px * 12}px,${clamp(eb.top / H) * 150}px)`
})
