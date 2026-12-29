import { main, more, jobs, me, links } from '../shared/work.js'
import { $, $$, clamp, ease, io, lerp, out, pinned, place, pointer, qs, run, span, through, top } from '../shared/kit.js'
import { T, laptop, phone, picture, pool, renderer } from '../shared/devices.js'
$('.work').innerHTML = main.map(w => `<article class="job" style="--t:#2459ea"><div class="in"><div class="txt"><h2>${w.name}</h2><p>${w.line}</p><ul>${w.facts.map(f => `<li>${f}</li>`).join('')}</ul><div class="acts">${links(w).map(([a, b], i) => `<a class="btn${i ? ' alt' : ''}" href="${b}">${a}</a>`).join('')}</div></div></div></article>`).join('')
$('.more').innerHTML = more.map((w, i) => `<a data-in="${i % 2}" href="${w.github || w.demo}"><h3>${w.name}</h3><p>${w.line}</p></a>`).join('')
$('.line').insertAdjacentHTML('beforeend', jobs.map(j => `<div data-in><h3>${j.role}</h3><small>${j.org}, ${j.when}</small>${j.line}</div>`).join(''))
$('.end .acts').innerHTML = `<a class="btn" href="mailto:${me.email}">Email me</a><a class="btn alt" href="${me.linkedin}">LinkedIn</a><a class="btn alt" href="${me.github}">GitHub</a>`

const canvas = $('#gl canvas'), { r, scene } = renderer(canvas, { env: .95 }), cam = new T.PerspectiveCamera(28, 1, .1, 60)
r.toneMappingExposure = 1.12
const shots = await Promise.all(main.map(w => picture(w.shot))), ph = await picture('../shared/shots/shift-phone.webp')
const lap = laptop(shots[0]), pho = phone(ph), key = new T.DirectionalLight('#ffffff', 1.6); key.position.set(-3, 6, 5); scene.add(key)
const rig = new T.Group(), sh = pool(6.2, 4.4, .42), sh2 = pool(1.9, .9, .4); rig.add(lap, sh); lap.position.y = 0; sh.position.y = -.062; scene.add(rig); scene.add(pho)
const arts = $$('.job'), imgs = $('.me img'), card = $('.me .card')
let sy = 0
run((now, k, snap) => {
  const W = innerWidth, H = innerHeight, small = W < 760, dpr = +(qs.get('s') || Math.min(devicePixelRatio, 2))
  sy = snap ? top() : lerp(sy, top(), Math.min(1, k * 1.6)); const p = (sy - place(arts[0])) / arts[0].offsetHeight  // 0 when the first project fills the window
  // portrait: the card and the figure turn a little against each other
  $('header').classList.toggle('on', top() > 30)
  const t0 = out((now - (window.T0 ||= now)) / 1300), px = pointer.x, py = pointer.y, hp = snap ? 1 : t0
  card.style.transform = `translateY(${(1 - hp) * 140}px) rotateY(${px * 5}deg) rotateX(${-py * 3}deg)`; card.style.opacity = hp
  imgs.style.transform = `translate3d(${px * 16}px,${(1 - hp) * 220 + py * 6}px,0)`
  $('.me').style.translate = `0 ${sy * -.10}px`
  arts.forEach((a, i) => { const q = p - i, o = span(q, -.42, -.12) * (1 - span(q, .34, .62)), el = a.querySelector('.txt'); if (i === arts.length - 1 && q > 0) { el.style.opacity = 1; el.style.translate = 'none' } else { el.style.opacity = o; el.style.translate = `0 ${(q < 0 ? 1 - span(q, -.5, -.08, out) : -span(q, .3, .7)) * 60}px` } })
  $('.line i').style.setProperty('--k', clamp((H * .72 - $('.line').getBoundingClientRect().top) / $('.line').offsetHeight))
  const gone = p > 3.95 + .6
  canvas.style.visibility = p < -.95 || gone ? 'hidden' : 'visible'; if (p < -.95 || gone) return
  const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (canvas.width !== cw || canvas.height !== ch) { r.setPixelRatio(1); r.setSize(cw, ch, false) }
  cam.aspect = W / H; cam.position.set(0, 1.25, small ? 12.5 : 9.6); cam.lookAt(0, .82, 0); cam.updateProjectionMatrix()
  const n = clamp(p, 0, 3), i = Math.min(2, Math.floor(n)), f = n - i, mv = io((f - .42) / .5), spread = small ? 0 : W / H * .98
  const side = j => (j % 2 ? -1 : 1) * spread, turn = j => (j % 2 ? .42 : -.42)
  const rise = span(p, -.86, -.08, io)
  const x = lerp(side(i), side(i + 1), mv), arc = Math.sin(mv * Math.PI)
  const exit = small ? 0 : Math.max(0, p - 3.26) * arts[0].offsetHeight / H * 4.78
  rig.position.set(small ? x - .12 : x, lerp(-3.4, small ? 1.0 : -.2, rise) + arc * .1 + exit, -arc * .9)
  rig.rotation.set(.10 + py * .035, lerp(turn(i), turn(i + 1), mv) + (1 - rise) * -.5 + px * .09, 0); rig.scale.setScalar(small ? .68 : 1.1)
  lap.open(lerp(0, 1, span(p, -.62, -.1, io)))
  lap.screen.show(shots[i], shots[i + 1], io((mv - .15) / .7))
  // the phone keeps the first project company
  const pk = span(p, -.2, .12, out) * (1 - span(p, .32, .6, io))
  pho.visible = pk > .001 && !small; pho.position.set(rig.position.x - 1.62, lerp(-2.6, .72, pk), 1.7); pho.rotation.set(-.04 + py * .04, .34 + px * .12 + (1 - pk) * 1.2, -.05); pho.scale.setScalar(.96)
  r.render(scene, cam)
})
