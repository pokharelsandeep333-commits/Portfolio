import { main, more, jobs, me, links } from '../shared/work.js'
import { $, $$, clamp, ease, io, lerp, out, place, pointer, qs, run, span, top } from '../shared/kit.js'
import { T, RoundedBoxGeometry, laptop, phone, picture, renderer, screen } from '../shared/devices.js'
const by = n => main.find(w => w.name.startsWith(n)), order = [by('Shift'), by('Home'), by('SandeepCloud'), by('Private')]
const act = l => l.map(([a, b], i) => `<a class="btn${i ? ' alt' : ''}" href="${b}">${a}</a>`).join('')
$('.txts').innerHTML = `<div class="txt"><h1>Hi, I’m Sandeep. Welcome to my desk.</h1><p>I’m an IT Support Desk Technician and Cyber Operations student at Dakota State University. This is what I build when I’m off the clock.</p><div class="acts">${act([['See my work', '#'], ['Get in touch', '#contact']])}</div></div>` +
  order.map(w => `<div class="txt card"><h2>${w.name}</h2><p>${w.line}</p><ul>${w.facts.map(f => `<li>${f}</li>`).join('')}</ul><div class="acts">${act(links(w))}</div></div>`).join('') +
  `<div class="txt card"><h2>Live on game nights</h2><p>I run the broadcasts for DSU athletics and esports: switching cameras, mixing audio, and keeping the stream up during the game.</p></div>` +
  `<div class="txt card"><h2>From Kathmandu to Madison</h2><p>I like building things that work and figuring out why things break. I grew up in Nepal, and I study Cyber Operations in South Dakota.</p></div>`
$('.jobs').innerHTML = jobs.map((j, i) => `<article data-in="${i}"><h3>${j.role}</h3><small>${j.when}</small>${j.line}</article>`).join('')
$('.more').innerHTML = more.map(w => `<a data-in href="${w.github || w.demo}"><h3>${w.name}</h3><p>${w.line}</p></a>`).join('')
$('.end .acts').innerHTML = act([['Email me', 'mailto:' + me.email], ['LinkedIn', me.linkedin], ['GitHub', me.github]])

const canvas = $('canvas'), { r, scene } = renderer(canvas, { shadows: true, env: .42 }), cam = new T.PerspectiveCamera(24, 1, .1, 80); r.toneMappingExposure = 1.05
const [soc, cloud, rag, ph, face] = await Promise.all(['soc-cis', 'cloud', 'rag-vault', 'shift-phone', 'me'].map(n => picture(`../shared/shots/${n}.webp`)))
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .72, metalness: 0, ...o })
const box = (w, h, d, m, x = 0, y = 0, z = 0, r = .04) => { const o = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m); o.position.set(x, y, z); return o }
const cyl = (a, b, h, m, x = 0, y = 0, z = 0, s = 40) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, s), m); o.position.set(x, y, z); return o }
const add = (g, ...o) => { g.add(...o); return g }
const white = mat('#f3f1ea'), green = mat('#1d5440'), black = mat('#17191c', { roughness: .5 }), steel = mat('#c3c8cc', { metalness: .85, roughness: .32 }), sand = mat('#e2cda6')
// oak, drawn once
const oakMap = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#cd9a5f'; x.fillRect(0, 0, 1024, 512); let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const y = rnd() * 512, a = rnd(); x.strokeStyle = `rgba(${a > .5 ? '150,101,54' : '236,202,154'},${.05 + rnd() * .13})`; x.lineWidth = .6 + rnd() * 2.6; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(340, y + (rnd() - .5) * 26, 680, y + (rnd() - .5) * 26, 1024, y + (rnd() - .5) * 10); x.stroke() } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t })()
const oak = mat('#ffffff', { map: oakMap, roughness: .55 }), edge = mat('#c49660', { roughness: .6 })
// room
const wallM = mat('#a3cbb1', { roughness: 1 }), wall = new T.Mesh(new T.PlaneGeometry(60, 40), wallM); wall.position.set(0, 6, -2); wall.receiveShadow = true; const floor = new T.Mesh(new T.PlaneGeometry(60, 30), mat('#8fbb9f', { roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -3, 12); floor.receiveShadow = true; scene.add(wall, floor)
const room = new T.Group(); scene.add(room)
const desk = add(new T.Group(), box(7.6, .15, 3.1, oak, 0, -.075, .1, .05), ...[[-3.5, -1.2], [3.5, -1.2], [-3.5, 1.4], [3.5, 1.4]].map(([x, z]) => cyl(.075, .05, 2.86, white, x, -1.58, z)), box(7.1, .22, .1, white, 0, -.26, -1.2)); room.add(desk)
// monitor
const mon = new T.Group(), ms = screen(2.82, 1.7625, .03, soc); ms.position.set(0, 1.42, .041); add(mon, box(2.94, 1.88, .075, black, 0, 1.42, 0, .035), ms, box(.5, .7, .06, steel, 0, .55, -.08, .03), box(1.05, .035, .62, steel, 0, .02, -.02, .017)); mon.position.set(.25, 0, -.78); room.add(mon)
// keyboard and mouse
const kb = add(new T.Group(), box(1.5, .05, .52, white, 0, .035, 0, .025)); for (let y = 0; y < 4; y++) for (let x = 0; x < 13; x++) if (!(y === 3 && x > 3 && x < 9)) kb.add(box(.092, .035, .092, y === 0 && x === 0 ? green : mat('#ffffff'), -.66 + x * .11, .072, -.17 + y * .112, .014)); kb.add(box(.53, .035, .092, mat('#ffffff'), 0, .072, .166, .014)); kb.position.set(.2, 0, .62); room.add(kb)
const mouse = new T.Mesh(new T.SphereGeometry(.5, 32, 20), white); mouse.scale.set(.24, .13, .38); mouse.position.set(1.28, .05, .64); room.add(mouse)
// the homelab laptop
const lap = laptop(cloud, { color: '#b9c0c4' }); lap.scale.setScalar(.56); lap.position.set(2.45, .03, .12); lap.rotation.y = -.42; lap.open(1); room.add(lap)
// phone on a small stand
const pho = phone(ph); pho.scale.setScalar(.5); const stand = add(new T.Group(), box(.46, .05, .4, oak, 0, .025, 0, .02), box(.42, .34, .04, oak, 0, .2, -.1, .015), box(.42, .06, .05, oak, 0, .075, .1, .015)); stand.children[1].rotation.x = -.24; pho.position.set(0, .56, -.005); pho.rotation.x = -.2; stand.add(pho); stand.position.set(-1.62, 0, .62); stand.rotation.y = .3; room.add(stand)
// broadcast camera
const bc = new T.Group(), gun = mat('#2b2f33', { roughness: .42 }), rubber = mat('#0d0e10', { roughness: .8 }), along = (...o) => o.map(m => (m.rotation.x = Math.PI / 2, m)), ring = (R, z, c = rubber, t = .012) => { const o = new T.Mesh(new T.TorusGeometry(R, t, 12, 48), c); o.position.set(0, 1.02, z); return o }
add(bc, box(.36, .36, .78, gun, 0, 1.02, -.06, .05), box(.37, .1, .5, rubber, 0, .93, -.1, .03),
  ...along(cyl(.135, .15, .3, gun, 0, 1.02, .44), cyl(.155, .155, .1, rubber, 0, 1.02, .46), cyl(.175, .15, .09, gun, 0, 1.02, .6), cyl(.128, .128, .01, new T.MeshStandardMaterial({ color: '#223a78', metalness: .75, roughness: .06, envMapIntensity: 2.2 }), 0, 1.02, .645)),
  ring(.152, .36), ring(.152, .55), ring(.158, .642, gun, .017), ring(.134, .65, steel, .008),
  box(.34, .27, .03, gun, -.36, 1.05, -.02, .02), box(.05, .05, .05, gun, -.185, 1.05, -.02, .02),
  box(.05, .05, .46, rubber, 0, 1.33, -.04, .022), box(.045, .14, .05, rubber, 0, 1.265, .13, .015), box(.045, .14, .05, rubber, 0, 1.265, -.22, .015), box(.13, .12, .16, rubber, 0, 1.12, -.5, .03),
  ...along(cyl(.036, .036, .34, rubber, .15, 1.31, .2), cyl(.026, .026, .16, steel, .15, 1.31, -.04)), cyl(.075, .09, .07, gun, 0, .81, 0), cyl(.04, .04, .24, steel, 0, .68, 0))
for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, l = cyl(.028, .02, .66, steel, Math.sin(a) * .2, .29, Math.cos(a) * .2); l.rotation.set(-Math.cos(a) * .62, 0, Math.sin(a) * .62); bc.add(l) }
const tally = new T.Mesh(new T.SphereGeometry(.018, 16, 12), new T.MeshBasicMaterial({ color: '#ff3b30' })); tally.position.set(.11, 1.13, .335); bc.add(tally); bc.position.set(-3.05, 0, -.25); bc.rotation.y = .62; bc.scale.setScalar(.92); room.add(bc)
// lamp
const lamp = new T.Group(), arm = (x1, y1, x2, y2) => { const l = Math.hypot(x2 - x1, y2 - y1), o = cyl(.024, .024, l, green, (x1 + x2) / 2, (y1 + y2) / 2, 0, 16); o.rotation.z = -Math.atan2(x2 - x1, y2 - y1); return o }
const hood = new T.Mesh(new T.LatheGeometry([[.05, .3], [.09, .29], [.12, .2], [.27, -.02], [.25, -.02], [.1, .17], [.05, .2]].map(([a, b]) => new T.Vector2(a, b)), 48), mat('#1d5440', { side: T.DoubleSide, roughness: .45 })); hood.position.set(-.62, 1.62, 0); hood.rotation.z = -.42
const bulb = new T.Mesh(new T.SphereGeometry(.09, 20, 16), new T.MeshBasicMaterial({ color: '#fff0cf' })); bulb.position.set(-.645, 1.66, 0); add(lamp, cyl(.24, .26, .05, green, 0, .025, 0), arm(0, .04, .3, .98), arm(.3, .98, -.55, 1.78), new T.Mesh(new T.SphereGeometry(.05, 16, 12), green), hood, bulb); lamp.children[3].position.set(.3, .98, 0); lamp.position.set(3.38, 0, -.85); room.add(lamp)
const warm = new T.PointLight('#ffd49a', 5, 5, 1.9); warm.position.set(2.72, 1.45, -.55); room.add(warm)
// plant, books, mug
const plant = add(new T.Group(), new T.Mesh(new T.LatheGeometry([[0, 0], [.2, 0], [.27, .4], [.24, .4], [.22, .34], [0, .34]].map(([a, b]) => new T.Vector2(a, b)), 40), white)), leafG = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.16, .12, .15, .4, 0, .62); s.bezierCurveTo(-.15, .4, -.16, .12, 0, 0); const g = new T.ShapeGeometry(s, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, -y * y * .55 - Math.abs(x) * -.35) } g.computeVertexNormals(); return g })(), leafM = [mat('#2f7a55', { side: T.DoubleSide, roughness: .5 }), mat('#3f9068', { side: T.DoubleSide, roughness: .5 })]
for (let i = 0; i < 15; i++) { const l = new T.Mesh(leafG, leafM[i % 2]), a = i * 2.4, t = i / 15; l.position.set(Math.sin(a) * .05, .36 + t * .12, Math.cos(a) * .05); l.rotation.set(0, a, 0); l.rotateX(.95 - t * .85); l.scale.setScalar(.85 + t * .35); plant.add(l) } plant.position.set(-2.12, 0, -1.02); room.add(plant)
const books = add(new T.Group(), box(.92, .13, .64, green, 0, .065, 0, .02), box(.84, .11, .6, sand, .02, .185, 0, .02), box(.88, .12, .62, mat('#e8e4d8'), -.02, .3, 0, .02)); books.children[1].rotation.y = .12; books.children[2].rotation.y = -.08; books.position.set(-1.35, 0, -1.12); books.rotation.y = .12; books.scale.setScalar(.8); room.add(books)
const mug = add(new T.Group(), new T.Mesh(new T.LatheGeometry([[0, 0], [.13, 0], [.145, .03], [.145, .3], [.125, .3], [.12, .05], [0, .05]].map(([a, b]) => new T.Vector2(a, b)), 40), green), new T.Mesh(new T.TorusGeometry(.085, .022, 12, 28), green)); mug.children[1].position.set(.17, .16, 0); mug.position.set(-.92, 0, 1.0); mug.rotation.y = -.5; room.add(mug)
// portrait, framed above the desk
const fw = 2.0, fh = 2.4, frame = add(new T.Group(), box(fw, fh, .09, oak, 0, 0, 0, .02), box(fw - .16, fh - .16, .04, mat('#f7f9f5', { roughness: .9 }), 0, 0, .04, .01)); const bg = new T.Mesh(new T.PlaneGeometry(fw - .42, fh - .42), new T.MeshStandardMaterial({ color: '#2459ea', roughness: .8 })); bg.position.z = .063
const im = new T.Mesh(new T.PlaneGeometry(1.0, 1.0 * 1400 / 1166), new T.ShaderMaterial({ transparent: true, uniforms: { t: { value: face } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){vec2 v=vec2(u.x,u.y*.93+.07);gl_FragColor=texture2D(t,v);}' })); im.scale.set(1.58, 1.58 * .93, 1); im.position.set(0, -.105, .067); frame.add(bg, im); frame.position.set(-1.98, 2.62, -1.94); room.add(frame)
// a small framed ridge, for home
const hill = add(new T.Group(), box(1.15, .86, .08, white, 0, 0, 0, .02)), hs = (pts, c, z) => { const s = new T.Shape(); s.moveTo(-.48, -.33); pts.forEach(([x, y]) => s.lineTo(x, y)); s.lineTo(.48, -.33); const m = new T.Mesh(new T.ShapeGeometry(s), mat(c)); m.position.z = z; return m }; const sky = new T.Mesh(new T.PlaneGeometry(.96, .66), mat('#dfe9ee')); sky.position.z = .0415; hill.add(sky, hs([[-.48, -.02], [-.3, .12], [-.2, .05], [-.02, .27], [.1, .12], [.2, .18], [.36, .0], [.48, .08]], '#f9fbfb', .043), hs([[-.48, -.16], [-.28, -.04], [-.1, -.14], [.12, .0], [.3, -.12], [.48, -.05]], '#7ea48f', .0445), hs([[-.48, -.26], [-.2, -.17], [.1, -.25], [.48, -.15]], '#1d5440', .046)); hill.position.set(2.75, 2.75, -1.94); room.add(hill)
room.traverse(o => { if (o.isMesh && !o.material.isShaderMaterial && !o.material.isMeshBasicMaterial) { o.castShadow = true; o.receiveShadow = true } })
const sun = new T.DirectionalLight('#fff3df', 2.5); sun.position.set(-5, 7.5, 7); sun.target.position.set(.3, 0, -.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 5.5, bottom: -4, near: 1, far: 22 }); sun.shadow.radius = 5; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target, new T.HemisphereLight('#f4fbf6', '#b9a888', .85))

// camera stops: where it stands, what it looks at
const stops = [
  { p: [.5, 3.1, 16.4], t: [.25, .98, -.4] },
  { p: [-.75, 1.0, 4.4], t: [-1.5, .62, .4] },
  { p: [.55, 1.6, 7.0], t: [.25, 1.28, -.7] },
  { p: [1.5, 1.45, 5.3], t: [2.40, .62, .1] },
  { p: [-.2, 1.62, 6.6], t: [.25, 1.3, -.7] },
  { p: [-1.55, 1.5, 4.9], t: [-2.92, .84, -.2] },
  { p: [-1.5, 2.75, 5.2], t: [-1.98, 2.55, -1.9] },
]
const txts = $$('.txt'), V = a => new T.Vector3(...a), pp = stops.map(s => V(s.p)), tt = stops.map(s => V(s.t)), look = new T.Vector3
r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true // nothing on the desk moves, so shadows are drawn once
let sy = 0
run((now, k, snap) => {
  const W = innerWidth, H = innerHeight, small = W < 760, dpr = +(qs.get('s') || Math.min(devicePixelRatio, 2)); sy = snap ? top() : lerp(sy, top(), Math.min(1, k * 1.6))
  const p = sy / H, t = snap ? 9 : (now - (window.T0 ||= now)) / 1000, px = pointer.x, py = pointer.y, last = stops.length - 1, step = 1.3
  $('header').classList.toggle('on', p > .75)
  const d = clamp(p / step, 0, last), i = Math.min(last - 1, Math.floor(d)), f = io((d - i - .28) / .6), pos = i + f
  txts.forEach((el, n) => { const q = n - pos, o = (1 - span(Math.abs(q), .1, .42)) * (n ? 1 : span(t, .3, 1.2)); el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${q * 110}px)` })
  if (p > 9.6) return
  const cw = Math.round(W * dpr), ch = Math.round(H * dpr); if (canvas.width !== cw || canvas.height !== ch) { r.setPixelRatio(1); r.setSize(cw, ch, false) }
  const intro = 1 - out(t / 2.2), hump = Math.sin(f * Math.PI)
  cam.position.lerpVectors(pp[i], pp[i + 1], f); look.lerpVectors(tt[i], tt[i + 1], f); cam.position.z += hump * 1.3 + intro * 3; cam.position.y += hump * .25 + intro * 1.2
  const near = cam.position.distanceTo(look); cam.position.x += px * near * .035; cam.position.y -= py * near * .02
  if (small) cam.position.sub(look).multiplyScalar(pos < .5 ? 1.75 : 1.5).add(look)
  cam.lookAt(look); cam.aspect = W / H; small ? cam.setViewOffset(W, H, 0, H * .21, W, H) : cam.setViewOffset(W, H, -W * lerp(.165, .205, clamp(pos)), 0, W, H); cam.updateProjectionMatrix()
  ms.show(soc, rag, io((pos - 3.25) / .6)); tally.visible = t % 1.6 < 1.1
  r.render(scene, cam)
})
