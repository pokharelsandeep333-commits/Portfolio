export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x) }
export const out = x => 1 - (1 - clamp(x)) ** 4
export const io = x => { x = clamp(x); return x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2 }
export const span = (x, a, b, f = ease) => f((x - a) / (b - a))
export const lerp = (a, b, t) => a + (b - a) * t
export const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)]
export const qs = new URLSearchParams(location.search)
export const still = qs.has('still')
// the page scrolls inside <body>, as the site does
export const top = () => document.body.scrollTop
const pos = new Map
export const place = el => { let y = 0, e = el; while (e && e !== document.body) { y += e.offsetTop; e = e.offsetParent } return y }
// progress of an element through the window: 0 as its top enters at the bottom, 1 as its bottom leaves at the top
export const through = el => (top() + innerHeight - place(el)) / (el.offsetHeight + innerHeight)
export const pinned = el => (top() - place(el)) / Math.max(1, el.offsetHeight - innerHeight)
// things marked data-in rise into place once, when their top reaches 88% of the window
export function reveals(now, snap) {
  for (const el of $$('[data-in]')) {
    if (el._t === undefined && el.getBoundingClientRect().top < innerHeight * .9) el._t = now + (+el.dataset.in || 0) * 90
    const k = el._t === undefined ? 0 : snap ? 1 : out((now - el._t) / 900)
    if (k !== el._k) { el._k = k; el.style.opacity = clamp(k * 1.6); el.style.translate = k < 1 ? `0 ${(1 - k) * 44}px` : 'none' }
  }
}
export const pointer = { x: 0, y: 0, tx: 0, ty: 0, seen: false }
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { pointer.seen = true; pointer.tx = e.clientX / innerWidth * 2 - 1; pointer.ty = e.clientY / innerHeight * 2 - 1 } })
export function run(frame) {
  let last = 0
  const go = (now, snap) => { const dt = Math.min(50, now - last || 16); last = now; const k = snap ? 1 : 1 - Math.exp(-dt / 130); pointer.x = lerp(pointer.x, pointer.tx, k); pointer.y = lerp(pointer.y, pointer.ty, k); reveals(now, snap); frame(now, k, snap) }
  window.frame = go
  if (!still) { const loop = n => { go(n, false); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
  window.ready = 1
}
