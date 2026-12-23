// A separate judge reads only the request (its true facts) and the page, never the slips, and must agree with the game every time:
// nothing on a page may go unasked-for without counting as wrong (a tester caught an earlier version doing that);
// a wrong page is visibly wrong, a right page is right, and every fix leaves a right page.
import {rng} from '../src/rules/rng.js';
import {KINDS,CLASSES,CHAINS,beside} from '../src/rules/kinds.js';
const J={
  picture(t,p){const e=[];if(p.eyes!==t.eyes)e.push('numbers');if(p.body!==t.body||p.hatc!==t.hatc)e.push('mixup');if(p.hold!==t.hold)e.push('missing');if(p.face!==(t.mood||'flat'))e.push('ps');if(p.extra)e.push('extra');return e},
  crate(t,p){const e=[];for(const i of t.items){const q=p.items.find(x=>x.id===i.id);if(!q)e.push('missing');else if(q.n!==i.n)e.push('numbers')}for(const q of p.items)if(!t.items.some(i=>i.id===q.id))e.push('extra');if(p.num!==t.num)e.push('mixup');if(t.fragile===null?p.fragile:p.fragile!==t.fragile)e.push('ps');return e},
  bill(t,p){const e=[];let sw=0;for(const i of t.items){const q=p.rows.find(x=>x.id===i.id);if(!q)e.push('missing');else{if(q.n!==i.n)e.push('numbers');if(q.price!==i.price)sw=1}}if(sw)e.push('mixup');if(p.fee)e.push('extra');if(p.off!==t.off)e.push('ps');const s=p.rows.reduce((a,i)=>a+i.n*i.price,0)+(p.fee?p.fee.cost:0)-p.off;if(s!==p.total)e.push('numbers');if(p.total<=0)e.push('SILLY TOTAL '+p.total);return e},
  plan(t,p){const e=[];let sw=0;for(const v of t.ev){const q=p.ev.find(x=>x.name===v.name);if(!q)e.push('missing');else if(q.from!==v.from)sw=1;else if(q.to!==v.to)e.push('numbers')}if(sw)e.push('mixup');for(const q of p.ev)if(!t.ev.some(v=>v.name===q.name))e.push('extra');if(t.said?p.wear!==t.wear:p.wear)e.push('ps');for(let i=1;i<p.ev.length;i++)if(p.ev[i].from<p.ev[i-1].to)e.push('OVERLAP');return e},
  facts(t,p){const e=[];for(const f of t.f){const q=p.rows.find(x=>x.say===f.say);if(!q)e.push('missing');else if(f.k==='num'){if(q.v!==f.v)e.push('numbers')}else if(q.a!==f.a)e.push('mixup')}if(p.made)e.push('extra');if(p.hush)e.push('ps');return e},
  seating(t,p){const e=[];for(const g of t.guests)if(!p.seats.includes(g))e.push('missing');if(p.seats[0]!==t.top)e.push('mixup');if(t.apart&&beside(p.seats,...t.apart))e.push('ps');if(p.seats.some(s=>s&&!t.guests.includes(s)))e.push('extra');return e}};
let n=0,bad=0;const seen={};
const fail=(...a)=>{if(bad++<12)console.log('FAIL',...a)};
const look=(k,job,slips,what)=>{n++;const a=J[k](job.truth,KINDS[k].page(job,slips)).sort().join(),b=slips.map(s=>s.cls).sort().join();if(a!==b)fail(what,k,'game',b||'right','judge',a||'right',JSON.stringify(job.truth),JSON.stringify(slips))};
for(let s=0;s<1200;s++){const r=rng({s});for(const k in KINDS)for(const lv of [0,2,5]){
  const job=KINDS[k].make(r,lv);look(k,job,[],'clean');
  const ids=new Set(job.lines.map(l=>l.id));if(ids.size!==job.lines.length)fail('dup line',k);
  const got=[];for(const c of CLASSES){const m=KINDS[k].slip(job,c,r);if(!m)continue;got.push(m);(seen[k]??={})[c]=(seen[k][c]||0)+1;look(k,job,[m],'one');
    for(const t of m.t)if(t[0]==='n'&&!ids.has(t.slice(2)))fail('no such line',k,t)}
  }
 for(const c of CHAINS){const jobs=c.make(r,4);look(c.kinds[0],jobs[0],[],'chain1');look(c.kinds[1],jobs[1],[],'chain2');
   for(const cl of CLASSES){const m=KINDS[c.kinds[0]].slip(jobs[0],cl,r);const q=m&&c.carry(m,jobs,r);if(q){look(c.kinds[1],jobs[1],[q],'carried');(seen['carry '+c.id]??={})[cl]=1}}}}
console.log(`fair: ${n} pages judged, ${bad} disagreements`);for(const k in seen)console.log('  ',k,Object.keys(seen[k]).join(' '));
if(bad)process.exit(1);
