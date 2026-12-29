// node clip4.mjs a|b|c [from to]: films a scripted visit, one frame at a time
import {browser} from './snap.mjs'; import fs from 'fs'
const [,,d,from='0',to='99999']=process.argv, FPS=24,W=1280,H=800, E=x=>x<.5?4*x**3:1-(-2*x+2)**3/2
const plan={
 a:[[0,3],[1.03,2.2],[1.03,1.5],[2.38,1.7],[2.38,1.1],[3.73,1.7],[3.73,1.1],[5.08,1.7],[5.08,1.1],['.more@-.3',1.6],['.more@-.3',.6],['#about',1.5],['#about',1.2],['.end@-.2',1.5],['.end@-.2',1.6]],
 b:[[0,3.4],[1.2,2.3],[1.2,1.3],[2.1,1.4],[2.1,1.0],[3.02,1.4],[3.02,1.0],[4.1,1.4],[4.1,1.0],['#about@-.35',1.7],['#about@.06',1.6],['#about@.06',1.1],['.more@-.45',1.4],['.more@-.45',.7],['.end',1.8],['.end',1.8]],
 c:[[0,3.4],[1.3,2.0],[1.3,1.1],[2.6,1.7],[2.6,1.1],[3.9,1.7],[3.9,1.1],[5.2,1.7],[5.2,1.0],[6.5,1.7],[6.5,1.1],[7.85,1.7],[7.85,1.2],['.sheet',1.6],['.sheet',1.0],['.more@-.3',1.2],['.end@-.18',1.4],['.end@-.18',1.6]]}[d]
const cur={a:t=>[.66+.13*Math.sin(t*1.3),.46+.14*Math.cos(t*1.05)],b:t=>[.5+.28*Math.sin(t*1.1-1),.5+.17*Math.cos(t*.95)],c:t=>[.62+.2*Math.sin(t*1.0-1),.5+.16*Math.cos(t*.9)]}[d]
const dir=`/tmp/film4/${d}`;fs.mkdirSync(dir,{recursive:true})
const b=await browser(),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log(e.message))
await p.goto(`http://localhost:4502/.scratch/afterglow-portfolio/${d}/?still&s=1`);await p.waitForFunction('window.ready');await p.evaluate(()=>document.fonts.ready)
const pl=await p.evaluate(pl=>pl.map(([v,s])=>{if(typeof v==='number')return [v*innerHeight,s];const [q,o='0']=v.split('@');return [Math.min(document.body.scrollHeight-innerHeight,document.body.scrollTop+document.querySelector(q).getBoundingClientRect().top+o*innerHeight),s]}),plan)
const dur=pl.reduce((a,b)=>a+b[1],0),N=Math.round(dur*FPS),y=t=>{let q=0;for(const [v,s] of pl){if(t<s)return q+(v-q)*E(t/s);t-=s;q=v}return q}
await p.evaluate(d=>{const c=document.createElement('div');c.id='cur';c.style.cssText='position:fixed;z-index:99;left:0;top:0;pointer-events:none';c.innerHTML='<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 8-6.4 1.6L7.4 18z" fill="#fff" stroke="#111" stroke-width="1.3"/></svg>';document.body.append(c);window.T0=d==='b'?400:d==='a'?600:200},d)
const F=+from,L=Math.min(N,+to), step=async(i,shot)=>{const t=i/FPS,[x,yy]=cur(t);await p.evaluate(([t,y,x,yy])=>{document.body.scrollTo({top:y,behavior:'instant'});dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:yy,pointerType:'mouse'}));cur.style.transform=`translate(${x}px,${yy}px)`;frame(1000+t*1000,false)},[t,y(t),x*W,yy*H]);if(shot)await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:94,timeout:90000})}
if(F){ // settle: walk the page quickly so one-time reveals have already played
 for(let i=Math.max(0,F-40);i<F;i++) await step(i,false)}
for(let i=F;i<L;i++){await step(i,true);if(i%20==0)fs.writeFileSync(`${dir}-${F}.log`,`${i}/${N}`)}
fs.writeFileSync(`${dir}-${F}.log`,`done ${N}`);await b.close()
