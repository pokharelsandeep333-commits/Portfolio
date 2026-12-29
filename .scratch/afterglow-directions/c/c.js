import { stage, clamp, span, lerp } from '../shared/gl.js'
import { works } from '../shared/words.js'
const $ = s => document.querySelector(s), body = document.body, qs = new URLSearchParams(location.search)
const line = 'I work the campus help desk. On game nights I run the live broadcast. After hours I build my own servers.'
$('.say h2').innerHTML = line.split(' ').map(w => `<span>${w}</span>`).join(' ')
$('.work').innerHTML = works.map(w => `<section class="pane"><div class="name">${w.short}</div><div class="full"><h3>${w.title.replace(' (DQA)', '').replace(' (Wazuh SIEM)', '')}</h3><p>${w.line}</p><small>${w.stack.slice(0, 5).join(', ')}</small><nav>${w.demo ? `<a href="${w.demo}">Open it</a>` : ''}${w.github ? `<a href="${w.github}">Read the code</a>` : ''}</nav></div></section>`).join('')

const g = stage($('#c'), /* glsl */`
uniform vec2 res,at,hand,look; uniform float px,tall,flute,A,W,dim,radius,time,lens,far,vert; uniform float edge[9],open[8]; uniform sampler2D tone,form,tn,td;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 ramp(float v){ // ink green, bottle green, ivory
  vec3 a=vec3(.010,.062,.048),b=vec3(.040,.245,.178),c=vec3(.42,.62,.49),d=vec3(.965,.94,.86);
  return v<.33?mix(a,b,v/.33):v<.66?mix(b,c,(v-.33)/.33):mix(c,d,(v-.66)/.34);}
vec3 back(vec2 p){vec2 q=(p-res*vec2(.5,.60))/res.y;float r=length(q*vec2(.85,1.));return mix(vec3(.050,.285,.212),vec3(.012,.092,.070),smoothstep(.0,.95,r));}
vec3 portrait(vec2 p,float lod){
  vec3 c=back(p); vec2 u=vec2((p.x-at.x)/(tall*.8327)+.5,(p.y-at.y)/tall);
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return c;
  float z=textureLod(form,u,2.).b; u+=look*(z-.5)*.03;
  vec2 t=textureLod(tone,u,lod).rg; float a=smoothstep(.06,.94,t.g); float l=t.r/max(t.g,.35);
  l=pow(l,.92)*1.12; vec3 n=vec3(textureLod(form,u,1.).xy*2.-1.,.6); float s=dot(normalize(n),normalize(vec3(look*.9+vec2(-.25,.35),.75)));
  l*=mix(.55,1.22,smoothstep(.1,.95,s));
  return mix(c,ramp(clamp(l*.98,0.,1.)),a*smoothstep(0.,.10,u.y));}
vec2 cell(vec2 u,int i){return vec2((float(i%4)+clamp(u.x,.004,.996))/4.,(1.-float(i/4)+clamp(u.y,.004,.996))/2.);}
vec3 thing(vec2 p,int i,vec2 c,float size,float lod){
  vec3 bg=back(p)*mix(.80,1.25,hash(vec2(float(i),3.))); vec2 u=(p-c)/size+.5;
  // a soft pool of shade under it
  bg*=1.-.45*exp(-dot((u-vec2(.5,.13))*vec2(2.6,8.),(u-vec2(.5,.13))*vec2(2.6,8.)));
  if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return bg;
  float a=smoothstep(.3,.9,textureLod(td,cell(u,i),lod).g); vec3 n=textureLod(tn,cell(u,i),lod).rgb; vec3 v=vec3(n.xy*2.-1.,0.); v.z=sqrt(max(0.,1.-dot(v.xy,v.xy)));
  vec3 L=normalize(vec3(look.x*1.2+.45,.75+look.y*.5,.85)); float l=max(dot(v,L),0.); vec3 h=normalize(L+vec3(0.,0.,1.));
  float s=pow(max(dot(v,h),0.),48.); float rim=pow(1.-v.z,2.5)*max(v.x*-.6+.4,0.);
  float t=(.15+.92*pow(l,1.7)+.18*rim)*mix(.3,1.,n.b)+s*.3;
  return mix(bg,ramp(clamp(t,0.,1.)),a);}
void main(){
  vec2 p=gl_FragCoord.xy; float ax=vert>.5?res.y-p.y:p.x;
  // which sheet of glass is this, and how open is it
  int id=0; for(int i=0;i<8;i++) if(ax>=edge[i]) id=i;
  float clear=0.; 
  if(W<.999){vec2 d=(p-hand)/res.y; float r=length(d); clear=radius<.01?0.:smoothstep(radius,radius*.62,r+.012*sin(p.x/flute*6.283));}
  float op=mix(clear,ax<edge[0]?1.:open[id],W);
  float k=1.-op;
  // ribbed glass: every rib is a small lens
  float f=p.x/flute, c=fract(f)-.5; 
  float bend=sin(c*3.14159)*.5; 
  vec2 q=p; q.x+=k*(bend-c)*flute*2.+k*bend*lens*px; 
  float slope=cos(c*3.14159);
  float lod=k*far;
  vec3 col;
  float per=dim;
  if(W<.999){ col=vec3(portrait(q+vec2(k*2.4*px*bend,0.),lod).r,portrait(q,lod).g,portrait(q-vec2(k*2.4*px*bend,0.),lod).b); }
  if(W>.001){
    float a=edge[id],b=edge[id+1],m=(a+b)*.5; vec2 cc; float size;
    if(vert>.5){ size=mix(res.y*.17,res.y*.42,open[id]); cc=vec2(mix(res.x*.80,res.x*.5,open[id]),res.y-mix(m,a+(b-a)*.40,open[id])); }
    else { size=mix(res.y*.62,min(res.y*.80,(b-a)*.92),open[id]); cc=vec2(m,res.y*mix(.50,.625,open[id])); }
    vec3 w=vec3(thing(q+vec2(k*2.4*px*bend,0.),id,cc,size,lod).r,thing(q,id,cc,size,lod).g,thing(q-vec2(k*2.4*px*bend,0.),id,cc,size,lod).b);
    float foot=vert>.5?0.:smoothstep(res.y*.40,0.,p.y)*open[id]*.55; w*=1.-foot;
    // edges of the sheets
    float e0=(ax-a)/px,e1=(b-ax)/px; 
    w=mix(w,vec3(.80,.93,.84),.55*exp(-e0*e0*.9)*step(.5,float(id)+vert)); w*=1.-.45*exp(-e1*.09); w+=vec3(.10,.17,.13)*exp(-e0*.10)*.55; if(ax<edge[0]) w=back(p)*.45;
    col=mix(col,w,W);
  }
  // light caught by the ribs
  float hi=pow(max(0.,sin((c+.18)*3.14159)),14.)*.10+pow(max(0.,-sin((c-.02)*3.14159)),6.)*.02;
  col*=1.-k*(1.-slope)*.34; col+=k*hi*vec3(.62,.86,.72)*(.35+.65*smoothstep(-.6,.6,look.x*.5+.2));
  // rim of the clear patch
  if(W<.999){float r=length((p-hand)/res.y);col+=(1.-W)*vec3(.5,.7,.58)*.10*exp(-pow((r-radius*.86)/.008,2.))*step(.02,radius);}
  col*=per; 
  float low=smoothstep(res.y*.46,res.y*.04,p.y)*A; col=mix(col,vec3(.012,.085,.064),low*.80);
  col+=(hash(p+fract(time)*31.)-.5)*.012; o=vec4(col,1.);
}`)
await g.tex('tone', '../shared/soft.webp'); await g.tex('form', '../shared/form.webp'); await g.tex('tn', '../shared/things-n.webp'); await g.tex('td', '../shared/things-d.webp')

let mouse = null, hand = null, look = [0, 0], t0 = performance.now(), grow = works.map((_, i) => i ? 1 : 8)
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') mouse = [e.clientX, e.clientY] })
const panes = [...document.querySelectorAll('.pane')], words = [...document.querySelectorAll('.say span')], start = 3.6
panes.forEach((el, i) => el.onclick = () => body.scrollTo({ top: innerHeight * (start + .35 + i), behavior: 'smooth' }))
function frame(now, snap) {
  const W = innerWidth, H = innerHeight, p = body.scrollTop / H, t = (now - t0) / 1000 + (+qs.get('t') || 0), k = snap ? 1 : .1, small = W < 700, S = +(qs.get('s') || Math.min(devicePixelRatio, 2)); g.size(S)
  const w = span(p, 3.05, 3.5), wide = span(p, .55, 2.6), tall = small ? H * .74 : H * lerp(1.0, 1.12, span(p, 0, 2)), cx = W / 2 + (small ? W * .07 : H * .075)
  const faceAt = [W / 2 + (small ? -W * .06 : -H * .062) + Math.sin(t * .5 - 3) * W * .022, (small ? H * .60 : H * .565) + Math.cos(t * .4 + 1.7) * H * .02]
  const goal = mouse ? [mouse[0], H - mouse[1]] : faceAt
  hand = hand ? [lerp(hand[0], goal[0], k), lerp(hand[1], goal[1], k)] : goal
  const lk = mouse ? [mouse[0] / W * 2 - 1, 1 - mouse[1] / H * 2] : [Math.sin(t * .4) * .4, Math.cos(t * .3) * .3]
  look = [lerp(look[0], lk[0], k), lerp(look[1], lk[1], k)]
  // eight sheets, one opened wide
  const q = clamp(p - start, 0, 7.99), on = Math.floor(q), L = small ? H : W
  grow = grow.map((v, i) => lerp(v, i === on ? (small ? 9.5 : 9) : 1, snap ? 1 : .085))
  const top = small ? 58 : 0, sum = grow.reduce((a, b) => a + b), e = [top]; grow.forEach(v => e.push(e.at(-1) + v / sum * (L - top)))
  const open = grow.map(v => clamp((v - 1) / (small ? 8.5 : 8)))
  g.gl.uniform1fv(g.gl.getUniformLocation(g.gl.getParameter(g.gl.CURRENT_PROGRAM), 'edge'), e.map(v => v * S)); g.gl.uniform1fv(g.gl.getUniformLocation(g.gl.getParameter(g.gl.CURRENT_PROGRAM), 'open'), open)
  g.set({ px: S, tall: tall * S, at: [cx * S, (small ? H * .19 : lerp(-.06, -.12, span(p, 0, 2)) * H) * S], flute: lerp(lerp(small ? 17 : 24, small ? W / 9 : W / 24, wide), small ? 13 : 20, span(p, 2.95, 3.1)) * S, lens: lerp(small ? 26 : 40, small ? 40 : 90, wide * (1 - w)), A: 1 - span(p, .3, .9), W: w,
    dim: lerp(1, .40, span(p, 1.0, 1.7) * (1 - w)), radius: (small ? .17 : .27) * (1 - span(p, .25, .9)) * span(t, .4, 1.8), time: t, hand: hand.map(v => v * S), look, vert: small ? 1 : 0, far: lerp(2.1, 3.4, span(p, .9, 1.7) * (1 - w)) })
  g.draw()
  const h = $('.hero'); h.style.opacity = 1 - span(p, .08, .5); h.style.transform = `translateY(${-p * 60}px)`
  const s = $('.say'), so = span(p, 1.0, 1.1) * (1 - span(p, 2.85, 3.1)); s.style.visibility = so > 0 ? 'visible' : 'hidden'; s.style.opacity = so
  words.forEach((el, i) => { const o = span(p, 1.1 + i * .062, 1.42 + i * .062); el.style.filter = o < 1 ? `blur(${(1 - o) * 11}px)` : 'none'; el.style.opacity = .25 + .75 * o })
  const wk = $('.work'); wk.style.visibility = w > .01 ? 'visible' : 'hidden'; wk.style.opacity = span(p, 3.25, 3.55)
  panes.forEach((el, i) => { el.style.flex = `${grow[i]} 1 0`; el.children[0].style.opacity = 1 - clamp(open[i] * 3); el.children[1].style.opacity = clamp(open[i] * 4 - 3); el.children[1].style.pointerEvents = i === on ? 'auto' : 'none' })
}
window.frame = frame
if (!qs.has('still')) { const loop = n => { frame(n); requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
window.ready = 1
