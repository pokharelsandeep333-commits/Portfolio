import { stage, clamp, ease, span, lerp } from '../shared/gl.js'
import objects from '../shared/objects.glsl.js'
import { works } from '../shared/words.js'
const $ = (s, e = document) => e.querySelector(s), body = document.body, qs = new URLSearchParams(location.search)
const Q = +(qs.get('q') || 1)

const roles = [
  ['IT Support Desk Technician', 'I deploy hardware, troubleshoot networks and enroll laptops, so students and faculty can get work done.'],
  ['Multimedia Streaming Technician', 'I run the live broadcasts for DSU athletics and esports: cameras, audio, and keeping the stream up.'],
  ['Cyber Operations student', 'A 4.0 at Dakota State. After hours I build my own servers and the security that watches them.'],
]
$('.roles').innerHTML = roles.map(([a, b]) => `<li><h2>${a}</h2><div><p>${b}</p></div></li>`).join('')
$('#infos').innerHTML = works.map(w => `<article class="info"><h3>${w.title.replace(' (DQA)', '')}</h3><p>${w.line}</p><small>${w.stack.slice(0, 5).join(', ')}</small><nav>${w.demo ? `<a href="${w.demo}">Open it</a>` : ''}${w.github ? `<a href="${w.github}">Read the code</a>` : ''}</nav></article>`).join('')
$('.rail').innerHTML = works.map(w => `<li>${w.short}</li>`).join('')

/* ---------- the figure, relit ---------- */
const fig = stage($('#fig'), /* glsl */`
uniform vec2 res,lamp,at,look; uniform float tall,key,lft,rgt,wall,time,high; uniform sampler2D lights,form,mask;
vec2 fuv(vec2 p){return vec2((p.x-at.x)/(tall*.8327)+.5,(p.y-at.y)/tall);}
float inside(vec2 u){vec2 s=step(vec2(0.),u)*step(u,vec2(1.));return s.x*s.y;}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=gl_FragCoord.xy; float U=res.y;
  vec2 d=(p-lamp)/U; float r=length(d);
  // the wall behind, with the figure's own soft shadow falling away from the lamp
  float glow=.17/(1.+r*r*8.)+.06*exp(-r*1.5);
  vec2 away=(p-lamp)/U*tall*.10; vec2 su=fuv(p-away-vec2(0.,-.01*tall)); 
  float sh=0.; for(int i=0;i<5;i++){float a=float(i)*1.256;sh+=textureLod(mask,clamp(su+vec2(cos(a),sin(a))*.022,0.,1.),5.).r*inside(su);} sh/=5.;
  sh*=smoothstep(0.,.04,su.x)*smoothstep(1.,.96,su.x);
  vec3 tint=vec3(1.,.90,.75);
  vec3 c=mix(vec3(1.),tint,.9)*glow*wall*(1.-.9*sh)*(.93+.14*noise(p/U*3.+7.))+vec3(.008);
  // the figure: painted light from the left, painted light from the right, and a key shaped by its depth
  vec2 u=fuv(p); float z=textureLod(form,clamp(u,0.,1.),2.).b; u+=look*(z-.55)*.034;
  float a=texture(mask,clamp(u,0.,1.)).r*inside(u); a=smoothstep(.08,.92,a);
  if(a>.001){
    vec3 L=texture(lights,u).rgb/max(a,.35); vec3 f=texture(form,u).rgb; vec3 n=normalize(vec3(f.xy*2.-1.,.62));
    vec3 dir=normalize(vec3(lamp-p,U*high)); float ndl=max(dot(n,dir),0.); float dist=1./(1.+dot(d,d)*1.1);
    float face=pow(L.r,1.4);
    float lit=face*(.03+key*2.7*pow(ndl,2.3)*dist);
    vec3 s=mix(vec3(.93,.96,1.),mix(vec3(1.),tint,.8),smoothstep(.0,.5,lit))*lit;
    s+=mix(vec3(.80,.90,1.),tint,.35)*pow(L.g,1.05)*lft*1.25;
    s+=vec3(1.,.84,.62)*pow(L.b,.95)*rgt*1.3;
    s*=smoothstep(0.,.2,u.y)*.94+.06;
    c=mix(c,s,a);
  }
  // dust in the beam
  for(int i=0;i<3;i++){float k=float(i)+1.;vec2 g=p/U*(5.+k*3.)+vec2(time*.012*k,-time*.02*k)+look*.3*k;vec2 id=floor(g),q=fract(g)-.5;float h=hash(id+k*17.);vec2 o=vec2(hash(id+3.),hash(id+9.))*.7-.35;
    c+=tint*step(.82,h)*smoothstep(.035,.0,length(q-o))*.3*exp(-r*2.4)*wall;}
  c=c/(1.+c*.12); c+=(hash(p+fract(time)*91.)-.5)*.014;
  o=vec4(c,1.);
}`)
await Promise.all([]); await fig.tex('lights', '../shared/lights.webp'); await fig.tex('form', '../shared/form.webp'); await fig.tex('mask', '../shared/alpha.webp')

/* ---------- the table, with one thing on it at a time ---------- */
const obj = stage($('#obj'), /* glsl */`
uniform vec2 res,off,lamp; uniform float ia,ib,mx,yaw,pitch,zoom,on;`+ objects + /* glsl */`
mat2 Y;
float map(vec3 p){vec3 q=p;q.xz=Y*q.xz;float a=thing(q,int(ia));if(mx>0.){a=mix(a,thing(q,int(ib)),mx);a=a*.7;}return a;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float shadow(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<34;i++){float d=map(p+l*t);r=min(r,9.*d/t);t+=clamp(d,.025,.3);if(r<.004||t>5.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float a=0.;for(int i=1;i<5;i++){float h=.07*float(i);a+=(h-map(p+n*h))/float(i);}return clamp(1.-a*1.9,0.,1.);}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
const float FL=-1.12;
vec3 shot(vec2 fc){
  vec2 q=(fc-.5*res)/res.y; q=(q-off)*zoom;
  vec3 ro=vec3(0.,.0,7.4),rd=normalize(vec3(q,-2.9)); mat2 P=rot(pitch); ro.yz=P*ro.yz; rd.yz=P*rd.yz;
  vec3 lp=vec3(lamp.x*3.4,2.3+lamp.y*1.5,2.5);
  vec3 tint=vec3(1.,.90,.75),c=vec3(0.);
  float t=4.6; bool hit=false; float b=dot(ro,rd),cc=dot(ro,ro)-2.6;
  if(b*b-cc>0.) for(int i=0;i<96;i++){float d=map(ro+rd*t);if(d<.0012){hit=true;break;}t+=d*.88;if(t>10.4)break;}
  float tf=(FL-ro.y)/rd.y;
  if(hit){vec3 p=ro+rd*t,n=nor(p),l=lp-p;float dl=length(l);l/=dl;
    float s=shadow(p+n*.01,l),o=ao(p,n),df=max(dot(n,l),0.);
    vec3 h=normalize(l-rd);float sp=pow(max(dot(n,h),0.),42.)*.5+pow(max(dot(n,h),0.),9.)*.10;
    float fr=pow(1.-max(dot(n,-rd),0.),4.);
    c=tint*(df*.95+sp*1.5)*s*13./(dl*dl)+tint*.02*o; 
    c+=vec3(.78,.88,1.)*max(dot(n,normalize(vec3(-lamp.x*1.4-.8,.55,-1.4))),0.)*.34*o*(.35+fr*2.);
    c+=tint*fr*.05*o;
  } else if(tf>0.&&rd.y<0.){vec3 p=ro+rd*tf,l=lp-p;float dl=length(l);l/=dl;float r=length(p.xz);
    float s=r<4.?shadow(p+vec3(0.,.01,0.),l):1.,o=r<3.?ao(p,vec3(0.,1.,0.)):1.;
    c=mix(vec3(1.),tint,.8)*(.008+.17*l.y*s*13./(dl*dl)*exp(-r*r*.07))*mix(.3,1.,o);
    vec3 rr=reflect(rd,vec3(0.,1.,0.)); float tt=.02;bool rh=false; if(r<2.4) for(int i=0;i<26;i++){float d=map(p+rr*tt);if(d<.004){rh=true;break;}tt+=d;if(tt>2.6)break;}
    if(rh){vec3 pp=p+rr*tt,n=nor(pp);c+=tint*max(dot(n,normalize(lp-pp)),0.)*.10*exp(-tt*1.6);}
    c*=smoothstep(9.,2.,r);
  }
  return c*on;}
void main(){Y=rot(yaw);vec3 c=vec3(0.);
#define N ${Q > 1 ? 2 : 1}
 for(int i=0;i<N*N;i++) c+=shot(gl_FragCoord.xy+(vec2(i%N,i/N)+.5)/float(N)-.5); c/=float(N*N);
 c=c/(1.+c*.30);c=pow(c,vec3(.98));c+=(hash(gl_FragCoord.xy)-.5)*.012;o=vec4(c+.012,1.);}`)

/* ---------- scroll, pointer, lamp ---------- */
let mouse = null, L = [0, 0], look = [0, 0], t0 = performance.now(), OL = [.4, .4]
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') mouse = [e.clientX, e.clientY] })
const figure = $('.figure'), work = $('.work'), infos = [...document.querySelectorAll('.info')], rail = [...document.querySelectorAll('.rail li')], lis = [...document.querySelectorAll('.roles li')]
rail.forEach((li, i) => li.onclick = () => body.scrollTo({ top: work.offsetTop + innerHeight * (.35 + i), behavior: 'smooth' }))
const yaws = [.6, .42, -.45, -.4, .45, .55, .3, .5]
function frame(now, snap) {
  const W = innerWidth, H = innerHeight, y = body.scrollTop, t = (now - t0) / 1000 + (+qs.get('t') || 0), k = snap ? 1 : .09, small = W < 700
  if (y < figure.offsetHeight) {
    const p = y / H, go = span(p, .15, 1.1), end = span(p, 2.95, 3.35)
    // where the lamp hangs for the hero, then for each of the three jobs
    const idle = [small ? W * .82 : W * .5 + Math.cos(t * .35) * W * .1, small ? H * .86 : H * .68 + Math.sin(t * .5) * H * .1]
    const cx = small ? W * .56 : lerp(W * .715, W * .27, go), tall = small ? lerp(H * .70, H * .74, go) : lerp(H * 1.0, H * 1.14, go)
    const base = small ? lerp(H * .30, H * .32, go) : lerp(-H * .02, -H * .17, go)
    const want = go < .5 ? (mouse ? [mouse[0], H - mouse[1]] : idle) : null
    const step = p < 1.72 ? 0 : p < 2.35 ? 1 : 2
    const spots = [[cx - tall * .62, H * .8], [cx + tall * .62, H * .72], [cx + tall * .12, H * 1.02]]
    const goal = want || spots[step]
    L[0] = lerp(L[0], goal[0], k); L[1] = lerp(L[1], goal[1], k)
    const lk = mouse ? [mouse[0] / W * 2 - 1, 1 - mouse[1] / H * 2] : [Math.sin(t * .4) * .5, Math.cos(t * .3) * .3]
    look[0] = lerp(look[0], lk[0], k); look[1] = lerp(look[1], lk[1], k)
    const side = clamp((L[0] - cx) / (tall * .5), -1.3, 1.3)
    const s1 = span(t, .25, .9), s2 = span(t, .8, 1.5), s3 = span(t, 1.3, 2.4), off = 1 - end
    const only = go * (step === 0 ? 1 : step === 1 ? 1 : .3)
    fig.set({ lamp: [L[0] * fig.canvas.width / W, L[1] * fig.canvas.height / H], look, time: t, at: [cx, base].map(v => v * fig.canvas.width / W), tall: tall * fig.canvas.width / W, high: lerp(.46, .4, go),
      key: s3 * off * (1 - .34 * (1 - go) * Math.exp(-(((L[0] - cx + tall * .1) / (tall * .32)) ** 2) - (((L[1] - base) / tall - .62) / .4) ** 2)) * lerp(1.12, 1 - .12 * only, go), lft: s1 * off * clamp(.55 - side * .62, lerp(.3, .07, go), 1.25), rgt: s2 * off * clamp(.5 + side * .62, lerp(.34, .07, go), 1.25), wall: s3 * off })
    fig.size(+(qs.get('s') || Math.min(devicePixelRatio, 1.5))); fig.draw()
    const h = $('.hero'); h.style.opacity = (1 - span(p, .1, .55)) * span(t, 1.2, 2.2); h.style.transform = `translateY(${-p * 90}px)`
    $('.roles').style.opacity = span(p, .85, 1.2) * (1 - span(p, 2.95, 3.2))
    lis.forEach((li, i) => { const on = i === step ? 1 : 0, o = li._o = lerp(li._o ?? on, on, k); li.style.opacity = .32 + .68 * o; li.lastElementChild.style.height = (li.lastElementChild.scrollHeight * o) + 'px' })
  }
  const w = (y - work.offsetTop) / H
  if (w > -1) {
    const q = clamp(w - .2, 0, 7.6), i = Math.min(7, Math.floor(q)), f = q - i, mx = i < 7 ? span(f, .8, 1) : 0, near = mx > .5 ? i + 1 : i
    const lm = mouse ? [mouse[0] / W * 2 - 1, 1 - mouse[1] / H * 2] : [Math.sin(t * .4) * .5 + .3, .4]
    OL[0] = lerp(OL[0], lm[0] * .8 + .25, k); OL[1] = lerp(OL[1], lm[1], k)
    obj.set({ ia: i, ib: Math.min(7, i + 1), mx, yaw: -lerp(yaws[i], yaws[Math.min(7, i + 1)], mx) - (f - .4) * .5, pitch: .3, off: small ? [0, .16] : [-.36, .03], zoom: small ? 2.1 : 1.5, lamp: OL, on: span(w, -.45, .1) })
    obj.size(+(qs.get('os') || qs.get('s') || Math.min(devicePixelRatio, 1) * .8)); obj.draw()
    infos.forEach((el, n) => { const d = n === i ? span(f, .72, .88) : n === i + 1 ? 1 - span(f, .88, 1.0) : 1, o = 1 - d; el.style.opacity = o * span(w, -.3, .05); el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${n === i ? -d * 24 : d * 24}px)` })
    rail.forEach((el, n) => { el.classList.toggle('on', n === near); el.style.setProperty('--p', n < near ? 0 : n === near ? clamp(n === i ? f / .9 : .02, .02, 1) : 0) })
  }
}
window.frame = frame
if (!qs.has('still')) { const loop = n => { frame(n); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
window.ready = 1
