// node clip.mjs a|b|c out.mp4  : films a scripted visit, one rendered frame at a time
import {browser} from './snap.mjs'; import fs from 'fs'; import {execFileSync} from 'child_process'
const [,,d,out,from='0',to]=process.argv, FPS=24,W=1280,H=800
const E=x=>x<.5?4*x**3:1-(-2*x+2)**3/2, plan={
 a:[[0,3.6],[1.4,1.5],[1.4,.7],[2.0,.8],[2.0,.7],[2.65,.8],[2.65,.6],[4.72,1.7],[4.72,.8],[5.7,1.0],[5.7,.5],[6.65,1.0],[6.65,.6],[7.65,1.0],[8.65,1.0],[8.65,.8]],
 b:[[0,3.4],[2.3,2.4],[2.3,1.0],[4.5,2.2],[4.5,.9],[5.5,1.1],[5.5,.6],[6.5,1.1],[6.5,.6],[7.5,1.1],[7.5,.9]],
 c:[[0,3.6],[.85,1.2],[2.7,2.8],[2.7,.5],[4,1.5],[4,.8],[5.05,1.0],[5.05,.6],[6.1,1.0],[6.1,.6],[7.1,1.0],[7.1,.8]]}[d]
const dur=plan.reduce((a,b)=>a+b[1],0), y=t=>{let p=0;for(const [v,s] of plan){if(t<s)return p+(v-p)*E(t/s);t-=s;p=v}return p}
const cur={a:t=>[.45+.27*Math.sin(t*1.25-1.2),.36+.16*Math.cos(t*1.0)],b:t=>[.29+.17*Math.sin(t*1.5),.46+.2*Math.cos(t*1.1)],c:t=>[.47+.13*Math.sin(t*1.5-1.0),.44+.1*Math.cos(t*1.2)]}[d]
const dir=`/tmp/film/${d}`;if(!+from&&!to)fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true})
const b=await browser(),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log(e.message))
await p.goto(`http://localhost:4501/.scratch/afterglow-directions/${d}/?still&s=1&os=.62`);await p.waitForFunction('window.ready');await p.evaluate(()=>document.fonts.ready)
await p.evaluate(()=>{const c=document.createElement('div');c.id='cur';c.style.cssText='position:fixed;z-index:99;left:0;top:0;width:22px;height:22px;pointer-events:none';c.innerHTML='<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 8-6.4 1.6L7.4 18z" fill="#fff" stroke="#111" stroke-width="1.3"/></svg>';document.body.append(c);window.T0=performance.now()})
const N=Math.round(dur*FPS)
for(let i=+from;i<(to?Math.min(N,+to):N);i++){const t=i/FPS,[x,yy]=cur(t);
 await p.evaluate(([t,y,x,yy,first])=>{document.body.scrollTo({top:y*innerHeight,behavior:'instant'});dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:yy,pointerType:'mouse'}));cur.style.transform=`translate(${x}px,${yy}px)`;cur.style.opacity=y<.4||y>3.5?1:.0;frame(T0+t*1000,false);if(first)frame(T0+t*1000,true)},[t,y(t),x*W,yy*H,i==+from])
 await p.screenshot({path:`${dir}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:94}); if(i%20==0)fs.writeFileSync(`${dir}${from}.log`,`${i}/${N}`)}
await b.close(); if(to)process.exit()
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',`${dir}/%04d.jpg`,'-c:v','libx264','-crf','20','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',out]);fs.writeFileSync(`${dir}.log`,'done')
