import * as G from '../src/rules/game.js';import {play} from '../tools/players.mjs';import {OFFICES} from '../src/rules/tools.js';import {KINDS,CLASSES} from '../src/rules/kinds.js';
let bad=0,n=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m)}};
// finish one page for a worker, with optional set-up
const one=(seed,set=()=>{},marks=()=>[])=>{const g=G.newRun({seed});g.day=2;G.startDay(g);set(g);const w=g.workers[0],s=g.slips[0];const m=marks(s,w,g);G.give(g,s.id,w.id,m);for(let i=0;i<400&&w.state==='work';i++)G.step(g,.1);return{g,w,s,p:w.page,m}};
// first run: page one always has a wrong number of eyes and page two is right
for(let i=0;i<200;i++){const g=G.newRun({seed:i,first:true});ok(g.slips.length===1&&g.slips[0].kind==='picture','first slip is a portrait');for(let k=0;k<2;k++){while(!g.slips.length)G.step(g,.1);const w=g.workers[i%2];G.give(g,g.slips[0].id,w.id);while(w.state==='work')G.step(g,.1);const c=w.page.slips.map(s=>s.cls).join();ok(c===(k?'':'numbers'),`tutorial page ${k+1}: ${c}`);for(const m of w.page.slips.slice())G.flag(g,w.page.id,m.t[0]);const pid=w.page.id;for(let q=0;q<5;q++)G.step(g,.1);G.send(g,pid)}ok(g.phase==='day','tutorial survives')}
let under=0,calc=0,motto=0,blindSeen=0,chk=0,found=0;
for(let i=0;i<1500;i++){
  let r=one(i,()=>{},(s,w)=>{const l=s.job.lines.find(l=>l.cls.includes(w.blind))||s.job.lines[0];return[l.id]});if(r.p.slips.some(m=>m.line===r.m[0]))under++;
  r=one(i,g=>g.tools.push('calc'));if(r.p.slips.some(m=>m.cls==='numbers'))calc++;
  r=one(i,(g)=>{g.tools.push('motto');g.motto=g.workers[0].blind});if(r.p.slips.some(m=>m.cls===r.g.motto))motto++;
  r=one(i);const c=r.g.workers[1];if(r.p.slips.length===1){const m=r.p.slips[0];G.pass(r.g,r.p.id,c.id);while(c.state==='work')G.step(r.g,.1);const hit=r.p.marks.some(t=>m.t.includes(t));if(m.cls===c.blind){blindSeen++;ok(!hit,'a checker cannot see its own blind spot')}else{chk++;if(hit)found++}}}
ok(!under,'an underlined line never goes wrong: '+under);ok(!calc,'calculator: no wrong numbers '+calc);ok(!motto,'motto works '+motto);ok(blindSeen>20&&found/chk>.85,`checkers find ${found}/${chk}`);
// asking a nervous worker "Are you sure?" keeps the same promises
{let asks=0,line=0,num=0,mot=0;for(let i=0;i<1500;i++){const r=one(i,g=>{g.workers[0].id='mabel';g.tools.push('sure','calc','motto');g.motto='missing'},s=>[s.job.lines[0].id]);if(!r.p)continue;const had=new Set(r.p.slips);if(G.ask(r.g,r.p.id)===null)continue;for(const m of r.p.slips)if(!had.has(m)){asks++;if(m.line===r.m[0])line++;if(m.cls==='numbers')num++;if(m.cls==='missing')mot++}}ok(asks>100,'nervous worker breaks pages: '+asks);ok(!line&&!num&&!mot,`asking keeps the promises: line ${line}, numbers ${num}, motto ${mot}`)}
// flagging something right costs four seconds and changes nothing
{const r=one(3);const l=r.s.job.lines.find(l=>!r.p.slips.some(m=>m.t.includes('n:'+l.id)));const b=r.p.slips.length;ok(G.flag(r.g,r.p.id,'n:'+l.id)===false&&r.p.hold===4&&r.p.slips.length===b,'wrong tap');ok(!G.send(r.g,r.p.id),'held page cannot be sent')}
// saving anywhere and loading gives the same night
for(let i=0;i<30;i++){const a=G.newRun({seed:i,office:'crowd'}),run=(g,t)=>{for(let k=0;k<t*4;k++){for(const w of g.workers){if(w.page&&!w.page.hold)G.send(g,w.page.id);if(w.state==='idle'&&g.slips.length)G.give(g,g.slips[0].id,w.id,[])}G.step(g,.25)}};run(a,20+i);const b=JSON.parse(JSON.stringify(a));run(a,30);run(b,30);a.events=b.events=[];ok(JSON.stringify(a)===JSON.stringify(b),'save round trip')}
// every office, every tool: runs always end
for(const office in OFFICES)for(let i=0;i<12;i++){const g=play({seed:i,office,who:i%2?'risk':'random'});ok(g.phase==='over',`${office} ends`);ok(g.workers.length<=5&&Number.isFinite(g.score),'sane end')}
for(let i=0;i<60;i++){const g=G.newRun({seed:i});g.tools=['coffee','stamps','refund','bell','night','rope','redpen','sure','chute'];G.setChute(g,g.workers[0].id);let k=0;while(g.phase!=='over'&&k++<9000){if(g.phase==='evening'){g.money+=200;G.nextDay(g);continue}for(const p of g.mornings.slice()){G.open(g,p.id);G.ask(g,p.id);p.hold=0;G.send(g,p.id)}for(const w of g.workers){if(w.page&&!w.page.hold)G.send(g,w.page.id);if(w.state==='idle'&&g.slips.length)G.give(g,g.slips[0].id,w.id,['all','ps'])}G.step(g,.25)}ok(g.phase==='over','all tools at once ends')}
console.log(`rules: ${n} checks, ${bad} failed`);if(bad)process.exit(1);
