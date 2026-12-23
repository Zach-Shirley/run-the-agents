// A hand-cranked game for a tester who can't play in real time. Start: node tools/tester.mjs serve <folder for pictures> [phone]
// Then, from another shell: node tools/tester.mjs look | tap X Y | key K | drag X Y X2 Y2 | wait S | stop
// Every command moves the game's clock: a look costs 3 s (7 s with a page open), a tap 1 s. Each prints where the new picture is.
import http from 'node:http';import {createRequire} from 'node:module';import {execSync} from 'node:child_process';import {serve} from './serve.mjs';
const PORT=8433,[cmd,...a]=process.argv.slice(2);
if(cmd!=='serve'){const r=await fetch(`http://127.0.0.1:${PORT}/${cmd}?${a.join(',')}`).catch(()=>null);console.log(r?await r.text():'not running');process.exit()}
const pw=createRequire(import.meta.url)(execSync('npm root -g').toString().trim()+'/playwright'),phone=a[1]==='phone';
const s=await serve(0),b=await pw.chromium.launch({headless:true,args:['--mute-audio']}),p=await b.newPage({viewport:phone?{width:375,height:812}:{width:1100,height:680}});await p.goto(`http://127.0.0.1:${s.address().port}/?test`);await p.evaluate(()=>{RTA.manual=true});let n=0;
const go=t=>p.evaluate(t=>{for(let i=0;i<t*10&&RTA.g&&RTA.g.phase==='day'&&document.querySelector('#screen').hidden;i++)RTA.tick(.1)},t);
http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x'),c=u.pathname.slice(1),v=u.search.slice(1).split(',').map(x=>isNaN(+x)?decodeURIComponent(x):+x);try{
  if(c==='stop'){r.end('stopped');await b.close();process.exit()}
  if(c==='tap'){await p.mouse.click(v[0],v[1]);await p.waitForTimeout(150);await go(1);await p.waitForTimeout(950)}if(c==='key')await p.keyboard.press(String(v[0]));if(c==='drag'){await p.mouse.move(v[0],v[1]);await p.mouse.down();await p.mouse.move(v[0]+30,v[1]+5,{steps:3});await p.mouse.move(v[2],v[3],{steps:6});await p.mouse.up();await go(1)}if(c==='wait')await go(Math.min(20,v[0]||1));
  if(c==='look')await go(await p.evaluate(()=>document.querySelector('#sheet').hidden?3:7));
  await p.waitForTimeout(250);const f=`${a[0]}/${String(++n).padStart(3,'0')}.png`;await p.screenshot({path:f});r.end(f)}catch(e){r.end('error '+e.message)}}).listen(PORT,'127.0.0.1');console.log('ready');
