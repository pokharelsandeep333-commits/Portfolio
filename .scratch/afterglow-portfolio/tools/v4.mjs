// node v4.mjs a w h name=y(viewports or sel)@mx,my
import {browser} from './snap.mjs'
const [,,d,w,h,...list]=process.argv; const b=await browser(); const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+(process.env.DPR||1)})
p.on('console',m=>['error'].includes(m.type())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.slice(0,300)))
await p.goto(`http://localhost:4502/.scratch/afterglow-portfolio/${d}/?still&s=${process.env.S||process.env.DPR||1}`);await p.waitForFunction('window.ready',null,{timeout:25000});await p.evaluate(()=>document.fonts.ready)
for(const it of list){const [n,a]=it.split('=');const [y,m='.5,.5']=a.split('@');const [x,yy]=m.split(',').map(Number);await p.mouse.move(x*w,yy*h)
 await p.evaluate(y=>{const t=isNaN(+y)?document.body.scrollTop+document.querySelector(y).getBoundingClientRect().top:+y*innerHeight;document.body.scrollTo({top:t,behavior:'instant'})},y);await p.waitForTimeout(60)
 await p.evaluate(()=>{for(let i=0;i<2;i++)frame(performance.now(),true)});await p.screenshot({path:`/tmp/v/${d}4-${n}.png`,timeout:60000})}
await b.close()
