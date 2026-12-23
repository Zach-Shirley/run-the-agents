// Scripted players. They act at human speed: reading, thinking and tapping all take time on the game's own clock,
// and they learn about workers only from the notebook, which holds only what a player has seen.
import * as G from '../src/rules/game.js';
import {rng} from '../src/rules/rng.js';
import {WORKERS} from '../src/rules/workers.js';
const TH=+(process.env.TH||.6);if(process.env.TW)Object.assign(G.T,JSON.parse(process.env.TW));
export const HANDS={quick:{note:1.8,tap:.7,read:5,glance:2.6,eye:.97},normal:{note:2.6,tap:1,read:7.5,glance:4,eye:.92},slow:{note:3.6,tap:1.4,read:10.5,glance:6,eye:.8}};
// what the notebook suggests: chance that this worker gets this sort of mistake
const guess=(w,c)=>{const seen=w.book.filter(b=>!b.hidden&&b.how!=='copied'),bad=seen.filter(b=>b.cls===c).length;return Math.min(.75,(bad*1+.16)/(1.2+Math.min(seen.length,6)*.45+bad*.6))};
const risk=(w,slip,ban=[])=>{let ok=1;const cl=new Set(slip.job.lines.filter(l=>!ban.includes(l.id)).flatMap(l=>l.cls));for(const c of cl)ok*=1-guess(w,c);return 1-ok};
const worst=(w,slip)=>{let b=null,v=.3;for(const l of slip.job.lines)for(const c of l.cls){const x=guess(w,c)/(slip.job.lines.filter(q=>q.cls.includes(c)).length);if(x>v){v=x;b=l.id}}return b};
const smart=p=>p==='risk'||p==='readall+'||p==='blind+';
export function play({seed,who='risk',hands='normal',office='round',first=false,tools=true,noNudge=false,pace='fit'}){
  const g=G.newRun({seed,office,first,pacing:pace}),r=rng({s:seed*7919+13}),h=HANDS[hands],real=.25;let busy=0,then=null,guard=0;const S=smart(who);
  const later=(t,f)=>{busy=t;then=f};
  while(g.phase!=='over'&&guard++<40000){
    if(g.phase==='evening'){ // everyone shops the same sensible way
      if(tools){const spare=()=>g.money-Math.max(0,G.rentOn(g,g.day+1)-150);if(g.hire&&spare()>g.hire.cost)G.hire(g);const like=['motto','coffee','night','redpen','calc','bell'];for(const t of like)if(g.offers.includes(t)&&spare()>80)G.buy(g,t)}
      G.nextDay(g);if(g.tools.includes('motto')){const n={};for(const w of g.workers)for(const b of w.book)if(b.cls!=='ok'&&!b.hidden)n[b.cls]=(n[b.cls]||0)+1;G.setMotto(g,Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'numbers')}busy=0;then=null;continue}
    if(busy>0){busy-=real;if(busy<=0&&then){const f=then;then=null;f()}}
    if(busy<=0)act();
    G.step(g,real*g.pace);g.events.length=0}
  return g;
  function act(){
    const ready=[...g.mornings.map(p=>({p,w:null})),...g.workers.filter(w=>w.state==='ready').map(w=>({p:w.page,w}))],idle=g.workers.filter(w=>w.state==='idle');
    if(S&&!noNudge){const t=g.workers.find(w=>w.tell&&w.tell!=='fret');if(t)return later(h.tap,()=>G.nudge(g,t.id))}
    if(g.slips.length&&idle.length){
      let s,w,m=[];
      if(S){let best=1e9;const rush=g.slips.slice().sort((a,b)=>a.left-b.left)[0];
        for(const x of (rush.left<18?[rush]:g.slips))for(const k of idle){const u=worst(k,x),rep=WORKERS[k.id].habit==='repeat'&&k.last===x.kind&&k.habitSeen?.5:0,tired=WORKERS[k.id].habit==='tired'&&k.row>=2&&k.rest<6&&k.habitSeen?.4:0;const v=(risk(k,x,u?[u]:[])+rep+tired)*x.hearts-x.pay*.01+x.left*.002;if(v<best){best=v;s=x;w=k;m=u?[u]:[]}}}
      else{s=g.slips.slice().sort((a,b)=>a.left-b.left)[0];w=idle[0]}
      return later(h.note+h.tap,()=>G.give(g,s.id,w.id,m))}
    if(ready.length){const {p}=ready.sort((a,b)=>b.p.slip.hearts-a.p.slip.hearts)[0],s=p.slip,mk=g.workers.find(w=>w.id===p.maker);
      let read;
      if(who==='readall'||who==='readall+')read=true;else if(who==='blind'||who==='blind+')read=false;else if(who==='random')read=r.chance(.5);
      else{const k=risk(mk,s,s.line||[]),pre=/guess|certain/.test(p.note)||p.gold?1:0,carry=s.chain?1.5:1;read=p.by===null||pre||s.hearts*carry*k>TH||g.day===0&&mk.book.length<2}
      if(read){const known=who==='risk'&&mk.book.filter(b=>b.cls!=='ok').length>1&&p.by,t=known?(h.glance+h.read)/2:h.read;
        return later(t,()=>{G.open(g,p.id);const m=p.slips.find(()=>r.chance(h.eye));
          if(m)return later(h.tap*1.5,()=>{G.noteRead(g,t+h.tap*1.5);G.flag(g,p.id,m.t[0]);later(h.tap,()=>{G.send(g,p.id)})});
          if(r.chance((1-h.eye)*.4)){const l=s.job.lines.find(l=>!p.slips.some(m=>m.t.includes('n:'+l.id)));if(l)return later(h.tap,()=>{G.flag(g,p.id,'n:'+l.id);later(4.2/g.pace,()=>G.send(g,p.id))})}
          later(h.tap,()=>{G.noteRead(g,t+h.tap);G.send(g,p.id)})})}
      return later(h.tap,()=>G.send(g,p.id))}
    busy=.25}}
export function many(o,n,from=1){const out={n,won:0,trust:0,rent:0,days:0,score:0,left:0,wrong:0,sent:0,walked:0,stars:0,stuck:0};const day=Array(7).fill(0);
  for(let i=0;i<n;i++){const g=play({...o,seed:from+i});if(g.over)out[g.over]++;else out.stuck++;out.days+=g.day+1;out.score+=g.score||0;out.left+=g.trust;out.wrong+=g.stats.wrong;out.sent+=g.stats.sent;out.walked+=g.stats.walked;out.stars+=g.stars||0;day[g.day]++}
  for(const k of ['days','score','left','wrong','sent','walked','stars'])out[k]=+(out[k]/n).toFixed(1);out.pct=Math.round(out.won/n*100);return out}
if(process.argv[1]&&process.argv[1].endsWith('players.mjs')&&process.argv[1].includes('tools')){const n=+process.argv[2]||200,hs=(process.argv[3]||'quick,normal,slow').split(','),pace=process.argv[4]||'fit',office=process.argv[5]||'round';
  for(const hands of hs)for(const who of ['readall','readall+','blind','blind+','random','risk']){const o=many({who,hands,pace,office},n);console.log(`${office} ${pace} ${hands}`.padEnd(20),who.padEnd(9),String(o.pct).padStart(3)+'% win','| trust',o.trust,'rent',o.rent,'| days',o.days,'score',o.score,'trust',o.left,'sent',o.sent,'wrong',o.wrong,'walked',o.walked,'stars',o.stars,o.stuck?'STUCK '+o.stuck:'')}}
