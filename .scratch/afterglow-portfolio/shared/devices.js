import * as T from 'three'
import { RoundedBoxGeometry } from './lib/jsm/RoundedBoxGeometry.js'
import { RoomEnvironment } from './lib/jsm/RoomEnvironment.js'
export { T, RoundedBoxGeometry }
export function renderer(canvas, { shadows = false, env = 1 } = {}) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = shadows; r.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(), pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = env
  return { r, scene }
}
const loader = new T.TextureLoader()
export const picture = src => new Promise((ok, no) => loader.load(src, t => { t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; ok(t) }, undefined, no))
// a lit screen that can slide from one picture to the next; colours pass straight through
export function screen(w, h, r, first) {
  const m = new T.ShaderMaterial({
    transparent: true,
    uniforms: { a: { value: first }, b: { value: first }, k: { value: 0 }, on: { value: 1 }, sz: { value: new T.Vector2(w, h) }, rad: { value: r }, glare: { value: 0 }, sa: { value: new T.Vector2(1, 1) }, sb: { value: new T.Vector2(1, 1) } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D a,b;uniform float k,on,rad,glare;uniform vec2 sz,sa,sb;
    void main(){vec2 p=abs(u-.5)*sz-sz*.5+rad;float d=length(max(p,0.))+min(max(p.x,p.y),0.)-rad;float e=max(fwidth(d),.0008);float m=1.-smoothstep(-e,e,d);
    float y=u.y-k;vec3 c=y>=0.?texture2D(a,(vec2(u.x,y)-vec2(.5,1.))*sa+vec2(.5,1.)).rgb:texture2D(b,(vec2(u.x,y+1.)-vec2(.5,1.))*sb+vec2(.5,1.)).rgb;
    c*=mix(1.,.86,smoothstep(.0,.03,k)*smoothstep(.0,-.03,abs(y)-.03));c=mix(vec3(.02,.025,.035),c,on);c+=glare*smoothstep(.55,1.05,u.x*.6+u.y*.7)*.10;gl_FragColor=vec4(c,m);}`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), m)
  const cover = t => { const ia = t.image.width / t.image.height, s = w / h; return ia > s ? [s / ia, 1] : [1, ia / s] }
  mesh.show = (a, b, k) => { m.uniforms.a.value = a; m.uniforms.b.value = b || a; m.uniforms.sa.value.set(...cover(a)); m.uniforms.sb.value.set(...cover(b || a)); m.uniforms.k.value = k }
  mesh.show(first, first, 0)
  return mesh
}
export function laptop(first, { color = '#a9b2c4' } = {}) {
  const g = new T.Group(), metal = new T.MeshStandardMaterial({ color, metalness: .9, roughness: .36 }), dark = new T.MeshStandardMaterial({ color: '#0a0c11', metalness: 0, roughness: .62, envMapIntensity: .45 })
  const W = 3.3, D = 2.24, H = 2.16
  const base = new T.Mesh(new RoundedBoxGeometry(W, .1, D, 6, .05), metal); g.add(base)
  const well = new T.Mesh(new RoundedBoxGeometry(2.9, .02, 1.02, 3, .01), new T.MeshStandardMaterial({ color: '#78829a', metalness: .8, roughness: .5 })); well.position.set(0, .044, -.34); g.add(well)
  const rows = [14, 14, 13, 12], keys = [], M = new T.Matrix4()
  rows.forEach((n, r) => { for (let i = 0; i < n; i++) { const w = 2.82 / n; keys.push([-1.41 + w * (i + .5), -.73 + r * .2, w - .035]) } })
  for (const [x, w] of [[-1.27, .24], [-1.0, .24], [-.73, .24], [0, 1.16], [.73, .24], [1.0, .24], [1.27, .24]]) keys.push([x, .07, w])
  const km = new T.InstancedMesh(new RoundedBoxGeometry(1, .03, .165, 3, .014), dark, keys.length); keys.forEach(([x, z, w], i) => km.setMatrixAt(i, M.makeScale(w, 1, 1).setPosition(x, .055, z))); g.add(km)
  const pad = new T.Mesh(new RoundedBoxGeometry(1.16, .012, .72, 3, .006), new T.MeshStandardMaterial({ color: '#9aa4b8', metalness: .75, roughness: .28 })); pad.position.set(0, .048, .66); g.add(pad)
  const notch = new T.Mesh(new RoundedBoxGeometry(.42, .03, .05, 3, .012), new T.MeshStandardMaterial({ color: '#8b93a3', metalness: .8, roughness: .4 })); notch.position.set(0, .045, D / 2 - .012); g.add(notch)
  const lid = new T.Group(); lid.position.set(0, .06, -D / 2 + .03); g.add(lid)
  const back = new T.Mesh(new RoundedBoxGeometry(W, H, .055, 6, .027), metal); back.position.set(0, H / 2, -.012); lid.add(back)
  const bezel = new T.Mesh(new RoundedBoxGeometry(W - .05, H - .05, .012, 4, .006), dark); bezel.position.set(0, H / 2, .017); lid.add(bezel)
  const s = screen(3.12, 1.95, .045, first); s.position.set(0, H / 2 + .015, .0245); lid.add(s)
  const cam = new T.Mesh(new T.CircleGeometry(.012, 16), new T.MeshBasicMaterial({ color: '#1f2937' })); cam.position.set(0, H - .045, .0246); lid.add(cam)
  g.open = k => { lid.rotation.x = Math.PI / 2 * (1 - k) - .30 * k; s.material.uniforms.on.value = clamp01((k - .25) / .4) }
  g.screen = s; g.lid = lid; g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } }); s.castShadow = false
  g.open(1); return g
}
const clamp01 = x => Math.min(1, Math.max(0, x))
export function phone(first) {
  const g = new T.Group(), W = .92, H = 1.94
  const shape = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
  const body = new T.Mesh(new T.ExtrudeGeometry(shape(W, H, .15), { depth: .06, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 4, curveSegments: 16 }), new T.MeshStandardMaterial({ color: '#2a2f3a', metalness: .85, roughness: .3 })); body.position.z = -.045; g.add(body)
  const s = screen(W - .03, H - .03, .135, first); s.position.z = .0305; g.add(s)
  g.screen = s; body.castShadow = true; return g
}
// a soft dark pool where something touches the table
export function pool(w, d, a = .35) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(16,30,66,${a * (1 - t) ** 2.2})`) } x.fillStyle = gr; x.fillRect(0, 0, 256, 256)
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; return m
}
