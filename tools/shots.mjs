// Pictures of the main screens. node tools/shots.mjs [chromium|firefox|webkit] [desk,phone,land,small]
import {createRequire} from 'node:module';import {serve} from './serve.mjs';import fs from 'node:fs';import {execSync} from 'node:child_process';
const pw=createRequire(import.meta.url)(execSync('npm root -g').toString().trim()+'/playwright');
const kind=process.argv[2]||'chromium',sizes=(process.argv[3]||'desk,phone').split(',');
export const SIZES={desk:[1366,768],phone:[375,812],land:[844,390],small:[1024,600]};
fs.mkdirSync('shots',{recursive:true});const srv=await serve(0),url=`http://127.0.0.1:${srv.address().port}/?test&mute`;
const b=await pw[kind].launch({headless:true,...(kind==='chromium'?{args:['--mute-audio']}:{})});
await Promise.all(sizes.map(async s=>{const [width,height]=SIZES[s],cx=await b.newContext({viewport:{width,height},hasTouch:s==='phone'||s==='land'}),p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  const shot=n=>p.screenshot({path:`shots/${s}-${n}.png`});await p.goto(url);await p.waitForTimeout(300);await shot('1home');
  await p.click('[data-a=new]');await p.waitForTimeout(300);await shot('2start');await p.click('.slip');await p.waitForTimeout(250);await shot('3give');await p.click('#sheet .fc.can');await p.evaluate(()=>RTA.run(12));await p.waitForTimeout(200);await shot('4ready');
  await p.click('.is-ready .open');await p.waitForTimeout(250);await shot('5read');
  await p.evaluate(()=>{const g=RTA.g;RTA.G.send(g,g.workers.find(w=>w.page).page.id);document.querySelector('#sheet .x').click()});
  await p.evaluate(()=>{ // jump to a full later night
    const {G}=RTA;const g=G.newRun({seed:5,office:'round'});g.day=4;G.join(g,g.pool.shift());G.join(g,g.pool.shift());G.join(g,g.pool.shift());g.first=false;G.startDay(g);RTA.g=g;RTA.startNight();RTA.run(9);for(let i=0;i<4&&g.slips.length;i++){const w=g.workers.find(w=>w.state==='idle');w&&G.give(g,g.slips[0].id,w.id,[])}RTA.run(7)});
  await p.waitForTimeout(250);await shot('6busy');
  for(const k of ['crate','bill','plan','facts','seating']){await p.evaluate(async k=>{const {KINDS}=await import('./src/rules/kinds.js');const {rng}=await import('./src/rules/rng.js');const g=RTA.g,r=rng({s:77+k.length});document.querySelector('#sheet .x')?.click();const w=g.workers[0],job=KINDS[k].make(r,5),m=KINDS[k].slip(job,'extra',r);
    Object.assign(w,{state:'ready',job:null,tell:null,page:{id:9000+k.length,slip:{id:9000+k.length,client:'The Lake Monster Fan Club',hearts:3,pay:31,kind:k,job},slips:[m],by:w.id,maker:w.id,found:[],marks:[],note:'My finest yet.',hold:0,age:0}});RTA.openPage(9000+k.length)},k);await p.waitForTimeout(220);await shot('7'+k)}
  await p.evaluate(()=>{document.querySelector('#sheet .x')?.click();const g=RTA.g;g.money=400;for(let i=0;i<3000&&g.phase==='day';i++)RTA.tick(.1)});await p.waitForTimeout(250);await shot('8evening');
  await p.evaluate(()=>{const g=RTA.g;if(g.phase==='evening'){RTA.G.nextDay(g);RTA.startNight();g.trust=1;document.querySelector('#screen').hidden=true;for(let i=0;i<4000&&g.phase==='day';i++){for(const w of g.workers){if(w.page)RTA.G.send(g,w.page.id);if(w.state==='idle'&&g.slips.length)RTA.G.give(g,g.slips[0].id,w.id,[])}RTA.tick(.1)}}});await p.waitForTimeout(250);await shot('9over');
  console.log(s,errs.length?errs:'no errors');await cx.close()}));
await b.close();srv.close();
