import {browser} from './snap.mjs'; import fs from 'fs'
const b=await browser(),p=await b.newPage({viewport:{width:900,height:900}});p.on('console',m=>console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log(e.message))
await p.goto('http://localhost:4501/.scratch/afterglow-directions/shared/still.html');await p.waitForFunction('window.ready')
const v=[[.62,.42],[.5,.12],[-.5,.16],[-.38,.12],[.5,.18],[.58,.42],[.3,.1],[.55,.2]]
for(const m of [0,1])for(let i=+process.argv[2];i<+process.argv[3];i++){const u=await p.evaluate(a=>shoot(...a),[i,v[i][0],-v[i][1],m]);fs.writeFileSync(`/tmp/v/t${m}${i}.png`,Buffer.from(u.split(',')[1],'base64'))}
await b.close()
