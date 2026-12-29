import { stage, clamp, span, lerp } from '../shared/gl.js'
import { works } from '../shared/words.js'
const $ = s => document.querySelector(s), body = document.body, qs = new URLSearchParams(location.search)
$('.work ul').innerHTML = works.map(w => `<li><h3>${w.title.replace(' (DQA)', '').replace(' (Wazuh SIEM)', '')}</h3><div><p>${w.line}</p><small>${w.stack.slice(0, 5).join(', ')}</small><nav>${w.demo ? `<a href="${w.demo}">Open it</a>` : ''}${w.github ? `<a href="${w.github}">Read the code</a>` : ''}</nav></div></li>`).join('')

const g = stage($('#c'), /* glsl */`
uniform vec2 res,at,oat,hand,look; uniform float list,px,tall,otall,A,B,C,ia,sp,time,poke,tilt,clearx,mobile; uniform sampler2D tone,form,tn,td,land;
vec2 fuv(vec2 p){return vec2((p.x-at.x)/(tall*.8327)+.5,(p.y-at.y)/tall);}
float inb(vec2 u){vec2 s=smoothstep(vec2(0.),vec2(.004),u)*smoothstep(vec2(1.),vec2(.996),u);return s.x*s.y;}
vec2 ouv(vec2 p){return (p-oat)/otall+.5;}
vec2 cell(vec2 u){float i=ia;return vec2((mod(i,4.)+clamp(u.x,.004,.996))/4.,(1.-floor(i/4.)+clamp(u.y,.004,.996))/2.);}
// height of the line that rests at q, in pixels
float lift(vec2 q){
  float h=0.;
  if(A>0.){vec2 u=fuv(q);if(u.x>0.&&u.x<1.&&u.y<1.){vec3 f=textureLod(form,u,0.).rgb;h+=A*f.b*tall*.062*smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x)*smoothstep(1.,.9,u.y);}}
  if(B>0.){float v=q.y/(res.y*.42); if(v<1.1) h+=B*res.y*textureLod(land,vec2(q.x/res.x,v/1.1),0.).r;}
  if(C>0.){vec2 u=ouv(q);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec2 d=textureLod(td,cell(u),0.).rg;h+=C*d.r*otall*.032;}}
  if(poke>0.){vec2 d=(q-hand)/res.y;float r=length(d*vec2(1.,1.6));h+=poke*res.y*.020*sin(r*46.-time*7.)*exp(-r*8.5);}
  return h;}
// half thickness of that line, in pixels
float ink(vec2 q){
  float base=.42*px, t=base;
  if(A>0.){vec2 u=fuv(q)+look*.004;float a=textureLod(tone,clamp(u,0.,1.),0.).g*inb(u);float l=textureLod(tone,clamp(u,0.,1.),0.).r/max(a,.4);
    float dk=1.-smoothstep(.06,.90,l); t=mix(t,mix(base,(.07+.43*pow(dk,1.15))*sp,a),A);}
  if(B>0.){t=mix(t,.62*px,B);}
  if(C>0.){vec2 u=ouv(q);float a=textureLod(td,cell(u),0.).g;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)a=0.;
    if(a>0.){vec3 n=textureLod(tn,cell(u),0.).rgb;vec3 v=vec3(n.xy*2.-1.,0.);v.z=sqrt(max(0.,1.-dot(v.xy,v.xy)));
      vec3 ld=normalize(vec3(look.x*1.1+.5,.62+look.y*.4,1.0));float l=max(dot(v,ld),0.)*.88+.04;l=pow(l,1.5)*mix(.35,1.,n.b);
      t=mix(t,mix(base,(.09+.41*(1.-smoothstep(.02,.85,l)))*sp,a),C);}
    float e=0.;vec2 w=vec2(2.2*px/otall,0.);for(int k=0;k<4;k++){vec2 o=k==0?w:k==1?-w:k==2?w.yx:-w.yx;vec2 uu=u+o;float aa=textureLod(td,cell(uu),0.).g;e=max(e,abs(aa-a));if(a>.5){vec3 m=textureLod(tn,cell(uu),0.).rgb;e=max(e,smoothstep(.25,.7,distance(m.xy,textureLod(tn,cell(u),0.).xy)));}}
    if(u.x>.01&&u.x<.99&&u.y>.01&&u.y<.99) t=max(t,e*a*C*sp*.5);}
  return t;}
float shown(vec2 q){ // where plain lines may be seen
  float x=q.x/res.x,y=q.y/res.y; float s=1.;
  float quiet=mix(smoothstep(clearx+.02,clearx-.16,x),smoothstep(.40,.60,y),mobile);
  s=mix(s,.55*quiet*smoothstep(.95,.86,y),A);
  s=mix(s,smoothstep(.425,.40,y),B);
  s=mix(s,mix(smoothstep(.50,.66,x),smoothstep(.55,.70,y),mobile)*.5*smoothstep(.94,.86,y),list);
  return s;}
void main(){
  vec2 p=gl_FragCoord.xy; vec3 paper=vec3(.937,.945,.941),inkc=vec3(.086,.129,.435);
  float maxh=A*tall*.062+B*res.y*.47+C*otall*.032+poke*res.y*.02+2.*px;
  float tp=ink(p);float i0=max(0.,floor((p.y-maxh)/sp)); float cov=0.;
  for(int k=0;k<72;k++){float i=i0+float(k);vec2 q=vec2(p.x,(i+.5)*sp);
    if(q.y>p.y+sp+poke*res.y*.02) break;
    float h=lift(q),c=q.y+h; float s=(lift(q+vec2(1.5*px,0.))-h)/(1.5*px); float d=(p.y-c)/sqrt(1.+s*s);
    float t=mix(tp,ink(q),step(.001,B));t+=B*px*clamp(-s,0.,1.6)*1.5;
    if(d<t+.7*px){
      float a=smoothstep(t+.55*px,t-.45*px,abs(d));
      float fat=smoothstep(.5*px,1.3*px,t);
      cov=a*max(shown(q),fat*(A+C)); 
      if(d<t*.2||a>.5) break; 
    }
  }
  vec3 c=mix(paper,inkc,cov); o=vec4(c,1.);
}`)
await g.tex('tone', '../shared/tone.webp'); await g.tex('form', '../shared/form.webp', { mip: false }); await g.tex('tn', '../shared/things-n.webp', { mip: false }); await g.tex('td', '../shared/things-d.webp', { mip: false })

// the land is worked out once per window shape and kept as a height map
const landGL = stage(document.createElement('canvas'), /* glsl */`uniform float asp;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ridge(vec2 p){float a=0.,w=1.,s=0.;for(int i=0;i<4;i++){float n=1.-abs(2.*ns(p)-1.);n*=n;a+=n*w;s+=w;w*=n*.55+.08;p=p*2.05+vec2(3.1,1.7);}return a/s;}
void main(){float x=uv.x*asp,v=uv.y*1.1;float m=smoothstep(asp*.80,asp*.10,x-.12*sin(v*5.));
    float e=smoothstep(0.,.95,v);
    vec2 rp=mat2(.8,.6,-.6,.8)*vec2(x*2.5+1.9,v*1.25+4.2);float r=ridge(rp);r=r*r*1.25+.12*ridge(rp*3.1);
    float pl=ns(vec2(x*1.4+4.,v*3.))*.055+.02;
    float hh=(m*e*(r*.36+.02)+pl*.8*smoothstep(0.,.3,v)*(1.-m));
  float k=clamp(hh,0.,.9999)*255.;o=vec4(floor(k)/255.,fract(k),0.,1.);}`)
function land(asp) {
  const w = 1024, h = 256, a = landGL.gl, px = new Uint8Array(w * h * 4), f = new Float32Array(w * h), G = g.gl
  landGL.canvas.width = w; landGL.canvas.height = h; a.viewport(0, 0, w, h); landGL.set({ asp }); landGL.draw(); a.readPixels(0, 0, w, h, a.RGBA, a.UNSIGNED_BYTE, px)
  for (let i = 0; i < f.length; i++) f[i] = (px[i * 4] + px[i * 4 + 1] / 255) / 255
  G.activeTexture(G.TEXTURE0 + 4); if (!land.t) { G.bindTexture(G.TEXTURE_2D, land.t = G.createTexture()); for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) G.texParameteri(G.TEXTURE_2D, G['TEXTURE_' + k], G[v]) }
  G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL, false); G.texImage2D(G.TEXTURE_2D, 0, G.R16F, w, h, 0, G.RED, G.FLOAT, f); g.set({}); g.int('land', 4)
}
let shape = 0
let mouse = null, hand = [0, 0], look = [0, 0], poke = 0, t0 = performance.now(), last = [0, 0]
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mouse = [e.clientX, e.clientY]; poke = 1 } })
const lis = [...document.querySelectorAll('.work li')], start = 4.1
lis.forEach((li, i) => li.onclick = () => body.scrollTo({ top: innerHeight * (start + .4 + i), behavior: 'smooth' }))
function frame(now, snap) {
  const W = innerWidth, H = innerHeight, p = body.scrollTop / H, t = (now - t0) / 1000 + (+qs.get('t') || 0), k = snap ? 1 : .1, small = W < 700
  const S = +(qs.get('s') || Math.min(devicePixelRatio, 2)); g.size(S)
  if (shape !== W / H) land(shape = W / H)
  const A = (1 - span(p, .15, 1.05)) * span(t, .2, 2), B = span(p, 1.0, 1.9) * (1 - span(p, 2.9, 3.6)), C0 = span(p, 3.6, 4.1)
  const q = clamp(p - start, 0, 7.99), i = Math.floor(q), f = q - i, C = C0 * (i < 7 ? 1 - span(f, .82, 1) : 1) * (i > 0 ? span(f, 0, .18) : 1)
  if (mouse) { hand[0] = mouse[0]; hand[1] = H - mouse[1]; look = [lerp(look[0], mouse[0] / W * 2 - 1, k), lerp(look[1], 1 - mouse[1] / H * 2, k)] }
  poke = snap ? +(qs.get('poke') || (mouse ? .8 : 0)) : poke * .985
  const fine = S > 1.4 ? 3.3 : 4
  const sp = lerp(lerp(small ? 3.1 : fine, small ? 7 : 8, span(p, .7, 1.3)), small ? 3.1 : fine, span(p, 3.3, 3.8))
  const tall = small ? H * .595 : H * .97
  g.set({ px: S, tall: tall * S, at: [(small ? W * .53 : W * .29) * S, (small ? H * .33 : -H * .03) * S], otall: (small ? W * .86 : Math.min(W * .5, H * .92)) * S, oat: [(small ? W * .5 : W * .755) * S, (small ? H * .74 : H * .47) * S],
    A, B, C, list: C0, ia: i, sp: sp * S, time: t, poke, hand: hand.map(v => v * S), look, clearx: .56, mobile: small ? 1 : 0, tilt: 0 })
  g.draw()
  const h = $('.hero'); h.style.opacity = (1 - span(p, .05, .5)) * span(t, .8, 1.8)
  $('.land').style.opacity = span(p, 1.35, 1.8) * (1 - span(p, 2.7, 3.1))
  const w = $('.work'); w.style.opacity = C0; w.style.visibility = C0 > .01 ? 'visible' : 'hidden'
  lis.forEach((li, n) => { const on = n === i ? 1 : 0, o = li._o = lerp(li._o ?? on, on, k * 1.4 > 1 ? 1 : k * 1.4), d = li.lastElementChild; d.style.height = d.scrollHeight * o + 'px'; li.firstElementChild.style.color = `color-mix(in srgb, #16216f ${o * 100}%, #8e94bb)` })
}
window.frame = frame
if (!qs.has('still')) { const loop = n => { frame(n); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
window.ready = 1
