// node v3.mjs a w h name=scrollInViewports@mx,my ...   (deterministic: one settled frame each)
import {browser} from './snap.mjs'
const [,,d,w,h,...list]=process.argv; const b=await browser(); const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+(process.env.DPR||1)})
p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.text().slice(0,500)));p.on('pageerror',e=>console.log('ERR',e.message))
await p.goto(`http://localhost:4501/.scratch/afterglow-directions/${d}/?still&t=${process.env.T||6}&s=${process.env.S||1}&${process.env.OS?`os=${process.env.OS}&`:""}q=${process.env.Q||1}`);await p.waitForFunction('window.ready',null,{timeout:25000});await p.evaluate(()=>document.fonts.ready)
for(const it of list){const [n,a]=it.split('=');const [y,m]=a.split('@');
 if(m){const [x,yy]=m.split(',').map(Number);await p.mouse.move(x*w,yy*h)}
 await p.evaluate(y=>{document.body.scrollTo({top:y*innerHeight,behavior:'instant'})},+y);await p.waitForTimeout(80)
 await p.evaluate(()=>{for(let i=0;i<2;i++)frame(performance.now(),true)});await p.screenshot({path:`/tmp/v/${d}-${n}.png`})}
await b.close()
