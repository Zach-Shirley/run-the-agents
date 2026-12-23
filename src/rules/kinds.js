// Six kinds of job. Each kind can make a request, list the ways a page of it can go wrong, and build the page.
// A slip is plain data: {cls, line, ...}. page(job, slips) is pure: the same job and slips always give the same page.
// Tap targets are 'n:<line id>' in the request and 'w:<part>' in the page. slip.t lists every place that counts as spotting it.
import * as C from './content.js';
const {NUM,cap}=C;
export const CLASSES=['numbers','missing','extra','mixup','ps'];
export const CLASS_NAME={numbers:'wrong number',missing:'left something out',extra:'made something up',mixup:'mixed two things up',ps:'ignored the P.S.'};
const L=(id,text,...cls)=>({id,text,cls});
const near=(r,n,min,max)=>{const o=[n-2,n-1,n+1,n+2].filter(x=>x>=min&&x<=max);return r.pick(o)};
const swapDigits=n=>Number(String(n).split('').reverse().join(''));
const all=r=>L('all',r.pick(C.THATS_ALL),'extra');

const picture={name:'Portrait',secs:7,
  make(r,lv,o={}){
    const body=o.body||r.pick(r.chance(.5)?C.LIGHT:C.DARK);
    const t={who:o.who||r.pick(C.SITTERS),eyes:o.eyes||r.int(1,lv>1?7:4),body,hatc:o.hatc||r.pick(C.LIGHT.includes(body)?C.DARK:C.LIGHT),hat:o.hat||r.pick(C.HATS),hold:null,mood:null,shape:r.int(0,3),mark:r.int(0,3),face:r.pick(['smile','flat','frown'])};
    const lines=[L('eyes',(lv<2?C.ODD[3]:r.pick(C.ODD))(t.eyes).replace(/one eyes/i,m=>m[0]==='O'?'One eye':'one eye'),'numbers'),L('col',`${cap(t.body)} body, ${t.hatc} ${t.hat}`,'mixup')];
    if(lv>0&&r.chance(.75)){t.hold=r.pick(C.ITEMS)[0];lines.push(L('hold',`Holding ${C.a(t.hold)}`,'missing'))}
    if(lv>1&&r.chance(.55)){const m=r.pick([['frown','P.S. No smiling. He never smiles.'],['smile','P.S. Make him smile. For once.'],['frown','P.S. He must look furious.'],['smile','P.S. Happy face, please. Lie if you have to.']]);t.mood=t.face=m[0];lines.push(L('ps',m[1],'ps'))}
    lines.push(all(r));
    return{title:`A portrait of ${t.who}`,lines,truth:t}},
  slip(job,cls,r){const t=job.truth;
    if(cls==='numbers'){const v=near(r,t.eyes,1,8);return{cls,line:'eyes',v,t:['n:eyes','w:eyes'],why:`${cap(NUM[t.eyes])} ${t.eyes===1?'eye':'eyes'} wanted. There ${v===1?'is':'are'} ${NUM[v]}.`}}
    if(cls==='mixup')return{cls,line:'col',t:['n:col','w:body','w:hat'],why:`The colours are swapped: ${t.body} belongs on the body.`};
    if(cls==='missing'&&t.hold)return{cls,line:'hold',t:['n:hold','w:hold'],why:`Where is the ${t.hold}?`};
    if(cls==='ps'&&t.mood)return{cls,line:'ps',t:['n:ps','w:mouth'],why:`Wrong face. The P.S. asked for a ${t.mood}.`};
    if(cls==='extra'){const v=r.pick(C.EXTRAS);return{cls,line:'all',v,t:['n:all','w:x'],why:`Nobody asked for ${v==='wings'?'wings':C.a(v)}.`}}
    return null},
  page(job,s){const p={...job.truth,extra:null};delete p.mood;
    for(const m of s){if(m.cls==='numbers')p.eyes=m.v;if(m.cls==='mixup')[p.body,p.hatc]=[p.hatc,p.body];if(m.cls==='missing')p.hold=null;if(m.cls==='ps')p.face=job.truth.mood==='smile'?'frown':'smile';if(m.cls==='extra')p.extra=m.v}
    return p}};

const crate={name:'Crate',secs:6.5,
  make(r,lv,o={}){
    const n=lv<1?2:lv<3?r.int(2,3):r.int(3,4);
    const items=o.items||r.some(C.ITEMS,n).map(i=>({id:i[0],n:r.int(1,lv<2?4:5)}));
    let num;do{num=r.int(12,98)}while(num%10===0||num%11===0);
    const t={items,num,street:r.pick(C.STREETS),fragile:null,look:r.chance(.4)};
    const lines=items.map((i,k)=>L('i'+k,`${cap(NUM[i.n])} ${C.many(i.id,i.n)}`,'numbers','missing'));
    lines.push(L('addr',`To ${t.num} ${t.street}`,'mixup'));
    if(lv>0&&r.chance(.5)){const v=r.chance(.6);t.fragile=v;lines.push(L('ps',v?r.pick(['P.S. Mark it FRAGILE.','P.S. It needs a FRAGILE sign. Trust us.']):r.pick(['P.S. Do not write FRAGILE. It gets ideas.','P.S. No FRAGILE sign. Thieves can read.']),'ps'))}
    lines.push(all(r));return{title:r.pick(['Pack a crate','A crate, packed','Things in a box, please']),lines,truth:t}},
  slip(job,cls,r,o={}){const t=job.truth;
    if(cls==='numbers'){const k=o.k??r.int(0,t.items.length-1),v=o.v??near(r,t.items[k].n,1,6);return{cls,line:'i'+k,k,v,t:['n:i'+k,'w:i'+k],why:`${cap(NUM[t.items[k].n])} ${C.many(t.items[k].id,t.items[k].n)}, not ${NUM[v]}.`}}
    if(cls==='missing'){const k=o.k??r.int(0,t.items.length-1);return{cls,line:'i'+k,k,t:['n:i'+k],why:`The ${C.many(t.items[k].id,t.items[k].n)} never made it in.`}}
    if(cls==='mixup')return{cls,line:'addr',t:['n:addr','w:addr'],why:`It's number ${t.num}, not ${swapDigits(t.num)}.`};
    if(cls==='ps'&&t.fragile!==null)return{cls,line:'ps',t:['n:ps','w:sign'],why:t.fragile?'No FRAGILE sign, and they asked for one.':'They asked for no FRAGILE sign.'};
    if(cls==='extra'){const v=r.pick(C.ITEMS.filter(i=>!t.items.some(x=>x.id===i[0])))[0];return{cls,line:'all',v,t:['n:all','w:x'],why:`Nobody ordered ${C.a(v)}.`}}
    return null},
  page(job,s){const t=job.truth;const p={items:t.items.map((i,k)=>({...i,part:'i'+k})),num:t.num,street:t.street,fragile:t.fragile===null?t.look:t.fragile};
    for(const m of s){if(m.cls==='numbers'){const i=p.items.find(x=>x.part==='i'+m.k);if(i)i.n=m.v}if(m.cls==='mixup')p.num=swapDigits(t.num);if(m.cls==='ps')p.fragile=!t.fragile}
    for(const m of s){if(m.cls==='missing')p.items=p.items.filter(x=>x.part!=='i'+m.k);if(m.cls==='extra')p.items.push({id:m.v,n:1,part:'x'})}
    return p}};

const bill={name:'Bill',secs:6,
  make(r,lv,o={}){
    const n=lv<2?2:r.int(2,3);
    const items=(o.items||r.some(C.ITEMS,n).map(i=>({id:i[0],n:r.int(1,4)}))).map(i=>({id:i.id,n:i.n,price:0}));
    const prices=r.shuffle([2,3,4,5,6,8,10]);items.forEach((i,k)=>i.price=prices[k]);
    const t={items,off:0};
    const lines=items.map((i,k)=>L('i'+k,`${cap(NUM[i.n])} ${C.many(i.id,i.n)} at $${i.price}`,'numbers','missing','mixup'));
    const least=Math.min(...items.map(i=>i.n*i.price)),offs=[2,3,5].filter(x=>x<least);
    if(lv>0&&offs.length&&r.chance(.6)){t.off=r.pick(offs);lines.push(L('ps',r.pick([`P.S. $${t.off} off. You promised.`,`P.S. Take off $${t.off}. I know your mother.`,`P.S. There's a $${t.off} discount, remember?`]),'ps'))}
    lines.push(all(r));return{title:r.pick(['Write up the bill','A bill, please','Bill them for this']),lines,truth:t}},
  slip(job,cls,r,o={}){const t=job.truth,true_=t.items.reduce((a,i)=>a+i.n*i.price,0)-t.off;
    if(cls==='numbers'){
      if(o.k==null&&r.chance(.6)){const v=r.pick([10,-10,9,-9,20].filter(d=>true_+d>0));return{cls,line:'total',v,t:['w:total'],why:`It adds up to $${true_}. The page says $${true_+v}.`}}
      const k=o.k??r.int(0,t.items.length-1),v=o.v??near(r,t.items[k].n,1,6);return{cls,line:'i'+k,k,v,t:['n:i'+k,'w:i'+k,'w:total'],why:`${cap(NUM[t.items[k].n])} ${C.many(t.items[k].id,t.items[k].n)}, not ${NUM[v]}.`}}
    if(cls==='missing'){const k=o.k??r.int(0,t.items.length-1);return{cls,line:'i'+k,k,t:['n:i'+k,'w:total'],why:`The ${C.many(t.items[k].id,t.items[k].n)} ${t.items[k].n===1?"isn't":"aren't"} on the bill.`}}
    if(cls==='mixup'){const t2=t.items;if(t2.length<2||t2[0].n===undefined)return null;return{cls,line:'i0',t:['n:i0','n:i1','w:i0','w:i1','w:total'],why:`Two prices are swapped: ${C.many(t2[0].id,2)} are $${t2[0].price}.`}}
    if(cls==='ps'&&t.off)return{cls,line:'ps',t:['n:ps','w:total'],why:`The $${t.off} discount is missing.`};
    if(cls==='extra'){const v=r.pick(C.FEES),c=r.int(3,9);return{cls,line:'all',v,c,t:['n:all','w:x','w:total'],why:`"${v}" is not a thing they bought.`}}
    return null},
  page(job,s){const t=job.truth;let rows=t.items.map((i,k)=>({...i,part:'i'+k})),off=t.off,add=0;
    for(const m of s){if(m.cls==='numbers'){if(m.line==='total')add=m.v;else{const i=rows.find(x=>x.part==='i'+m.k);if(i)i.n=m.v}}if(m.cls==='mixup'){[rows[0].price,rows[1].price]=[rows[1].price,rows[0].price]}if(m.cls==='ps')off=0}
    for(const m of s)if(m.cls==='missing')rows=rows.filter(x=>x.part!=='i'+m.k);
    const x=s.find(m=>m.cls==='extra');
    const sum=rows.reduce((a,i)=>a+i.n*i.price,0)+(x?x.c:0)-off+add;
    return{rows,fee:x?{name:x.v,cost:x.c}:null,off,total:sum}}};

const H=h=>h===0?12:h>12?h-12:h;
const plan={name:'Day plan',secs:7,
  make(r,lv,o={}){
    const n=o.who?o.who.length:lv<3?3:r.int(3,4);
    let h=r.int(8,10);const names=o.who?o.who.map(w=>`${w}'s speech`):r.some(C.EVENTS,n);
    const ev=names.map(name=>{const from=h,len=o.who?1:r.int(1,2);h=from+len+(r.chance(.45)?1:0);return{name,from,to:from+len}});
    const t={ev,wear:null,alt:null};
    const lines=ev.map((e,k)=>L('e'+k,`${e.name}, ${H(e.from)} to ${H(e.to)}`,'mixup','missing','numbers'));
    const w=r.pick(C.WEAR),f=r.chance(.5);t.wear=f?w[0]:w[1];t.alt=f?w[1]:w[0];
    if(lv>0&&r.chance(.55)){t.said=true;lines.push(L('ps',r.pick([`P.S. Wear ${t.wear}, not ${t.alt}.`,`P.S. Last time it was ${t.alt}. This time, ${t.wear}.`]),'ps'))}
    lines.push(all(r));return{title:o.who?'Now the speeches':r.pick(['Plan my day','A plan for Sunday','Organise me']),lines,truth:t}},
  slip(job,cls,r,o={}){const t=job.truth,n=t.ev.length;
    if(cls==='mixup'){const k=r.int(0,n-2);return{cls,line:'e'+k,k,t:['n:e'+k,'n:e'+(k+1),'w:e'+k,'w:e'+(k+1)],why:`${t.ev[k].name} and ${t.ev[k+1].name} are swapped.`}}
    if(cls==='missing'){const k=o.k??r.int(0,n-1);return{cls,line:'e'+k,k,t:['n:e'+k],why:`${t.ev[k].name} isn't in the plan.`}}
    if(cls==='numbers'){const k=r.int(0,n-1),next=t.ev[k+1]?t.ev[k+1].from:99,e=t.ev[k],opts=[e.to+1<=next?e.to+1:0,e.to-1>e.from?e.to-1:0].filter(Boolean);if(!opts.length)return n-1===k?null:plan.slip(job,cls,r);const v=r.pick(opts);return{cls,line:'e'+k,k,v,t:['n:e'+k,'w:e'+k],why:`${e.name} ends at ${H(e.to)}, not ${H(v)}.`}}
    if(cls==='ps'&&t.said)return{cls,line:'ps',t:['n:ps','w:wear'],why:`They said ${t.wear}, not ${t.alt}.`};
    if(cls==='extra'){const from=t.ev[n-1].to;return{cls,line:'all',v:r.pick(C.EXTRA_EVENTS),from,t:['n:all','w:x'],why:'Nobody asked for that last one.'}}
    return null},
  page(job,s){const t=job.truth;let ev=t.ev.map((e,k)=>({...e,part:'e'+k})),wear=t.wear;
    for(const m of s){if(m.cls==='mixup'){[ev[m.k].name,ev[m.k+1].name]=[ev[m.k+1].name,ev[m.k].name]}if(m.cls==='numbers')ev[m.k].to=m.v;if(m.cls==='ps')wear=t.alt}
    for(const m of s){if(m.cls==='missing')ev=ev.filter(e=>e.part!=='e'+m.k);if(m.cls==='extra')ev.push({name:m.v,from:Math.max(m.from,...ev.map(e=>e.to)),to:Math.max(m.from,...ev.map(e=>e.to))+1,part:'x'})}
    return{ev,wear}}};

const facts={name:'Fact sheet',secs:7.5,
  make(r,lv,o={}){
    const beast=r.pick(C.BEASTS),nf=lv<3&&!o.look?1:2,f=[];
    if(o.look){const body=r.pick(C.LIGHT),hatc=r.pick(C.DARK);f.push({k:'num',say:`It has ${NUM[o.look]} ${o.look===1?'eye':'eyes'}`,label:'Eyes',v:o.look,small:true});f.push({k:'pair',say:`The body is ${body}, the hat is ${hatc}`,la:'Body',lb:'Hat',a:body,b:hatc})}
    else{for(const x of r.some(C.FACT_NUM,nf)){const v=r.int(2,60);f.push({k:'num',say:`It ${x[0].replace('#',v)}`,label:x[1],v})}
      const a=r.pick(C.FACT_EAT),b=r.pick(C.FACT_FEAR);f.push({k:'pair',say:`It eats ${a} and fears ${b}`,la:'Eats',lb:'Fears',a,b})}
    const t={beast,f,hush:null};
    const lines=f.map((x,k)=>L('f'+k,x.say+'.',...(x.k==='num'?['numbers','missing']:['mixup','missing'])));
    if(lv>1&&r.chance(.5)){const h=r.pick(C.HUSH);t.hush=h[1];lines.push(L('ps',`P.S. Don't mention ${h[0]}.`,'ps'))}
    lines.push(all(r));return{title:`Fact sheet: the ${beast}`,lines,truth:t}},
  slip(job,cls,r){const f=job.truth.f;
    if(cls==='numbers'){const k=r.pick(f.map((x,i)=>x.k==='num'?i:-1).filter(i=>i>=0)),x=f[k];let v=x.small?near(r,x.v,1,8):x.v>11&&x.v%11&&x.v%10&&r.chance(.5)?swapDigits(x.v):x.v+r.pick([10,20,-1,1,3].filter(d=>x.v+d>0));return{cls,line:'f'+k,k,v,t:['n:f'+k,'w:f'+k],why:`The request says ${x.v}. The page says ${v}.`}}
    if(cls==='mixup'){const k=f.findIndex(x=>x.k==='pair'),x=f[k];return{cls,line:'f'+k,k,t:['n:f'+k,'w:f'+k],why:`Swapped. ${x.la}: ${x.a}. ${x.lb}: ${x.b}.`}}
    if(cls==='missing'){const k=r.int(0,f.length-1);return{cls,line:'f'+k,k,t:['n:f'+k],why:'One of the facts never made it onto the page.'}}
    if(cls==='ps'&&job.truth.hush)return{cls,line:'ps',t:['n:ps','w:hush'],why:'They asked you not to mention that.'};
    if(cls==='extra')return{cls,line:'all',v:r.pick(C.MADE_UP),t:['n:all','w:x'],why:'Nobody said that. It was made up on the spot.'};
    return null},
  page(job,s){const t=job.truth;let rows=t.f.map((x,k)=>({...x,part:'f'+k}));
    for(const m of s){const i=rows.find(x=>x.part===m.line);if(m.cls==='numbers')i.v=m.v;if(m.cls==='mixup')[i.a,i.b]=[i.b,i.a]}
    for(const m of s)if(m.cls==='missing')rows=rows.filter(x=>x.part!=='f'+m.k);
    const x=s.find(m=>m.cls==='extra');
    return{beast:t.beast,rows,made:x?x.v:null,hush:s.some(m=>m.cls==='ps')?t.hush:null}}};

export const beside=(seats,a,b)=>{const i=seats.indexOf(a),j=seats.indexOf(b),n=seats.length;return i>=0&&j>=0&&(Math.abs(i-j)===1||Math.abs(i-j)===n-1)};
const seating={name:'Table plan',secs:7,
  make(r,lv,o={}){
    const n=lv<4&&!o.small?r.int(4,5):o.small?4:r.int(5,6),g=r.some(C.GUESTS,n),top=g[0];
    const t={guests:r.shuffle(g),top,apart:null,seats:null};
    const ps=o.small||r.chance(.6);if(ps)t.apart=[g[1],g[2]];
    let seats;do{seats=[top,...r.shuffle(g.slice(1))]}while(ps&&beside(seats,...t.apart));t.seats=seats;
    const lines=[L('who',`Guests: ${t.guests.join(', ')}`,'missing'),L('top',`${top} sits under the crown`,'mixup')];
    if(ps)lines.push(L('ps',`P.S. Keep ${t.apart[0]} away from ${t.apart[1]}. ${r.pick(C.FEUDS)}`,'ps'));
    lines.push(all(r));return{title:r.pick(['Seat my dinner guests','A table plan','Who sits where']),lines,truth:t}},
  slip(job,cls,r){const t=job.truth,s=t.seats,n=s.length;
    if(cls==='missing'){const i=r.int(1,n-1);return{cls,line:'who',v:s[i],t:['n:who','w:s'+i],why:`${s[i]} has nowhere to sit.`}}
    if(cls==='mixup'){const ok=[];for(let i=1;i<n;i++){const q=s.slice();[q[0],q[i]]=[q[i],q[0]];if(!t.apart||!beside(q,...t.apart))ok.push(i)}if(!ok.length)return null;const i=r.pick(ok);return{cls,line:'top',i,t:['n:top','w:s0','w:s'+i],why:`${t.top} should be under the crown.`}}
    if(cls==='ps'&&t.apart){const ok=[];for(let i=1;i<n;i++)for(let j=i+1;j<n;j++){const q=s.slice();[q[i],q[j]]=[q[j],q[i]];if(beside(q,...t.apart))ok.push([i,j])}if(!ok.length)return null;const [i,j]=r.pick(ok),q=s.slice();[q[i],q[j]]=[q[j],q[i]];return{cls,line:'ps',i,j,t:['n:ps','w:s'+q.indexOf(t.apart[0]),'w:s'+q.indexOf(t.apart[1])],why:`${t.apart[0]} is right beside ${t.apart[1]}.`}}
    if(cls==='extra')return{cls,line:'all',v:r.pick(C.CRASHERS),t:['n:all','w:s'+n],why:'That one was not invited.'};
    return null},
  page(job,sl){const t=job.truth;let q=t.seats.slice();
    for(const m of sl){if(m.cls==='mixup')[q[0],q[m.i]]=[q[m.i],q[0]];if(m.cls==='ps')[q[m.i],q[m.j]]=[q[m.j],q[m.i]]}
    for(const m of sl){if(m.cls==='missing')q=q.map(x=>x===m.v?null:x);if(m.cls==='extra')q.push(m.v)}
    return{seats:q}}};

export const KINDS={picture,crate,bill,plan,facts,seating};

// Two-page jobs. The second page is made from the first, so what was wrong on page one turns up again on page two.
export const CHAINS=[
  {id:'delivery',name:'Pack it, then bill it',kinds:['crate','bill'],
    make(r,lv){const one=crate.make(r,Math.min(lv,2));return[one,bill.make(r,lv,{items:one.truth.items})]},
    carry:(m,jobs,r)=>m.cls==='numbers'?bill.slip(jobs[1],'numbers',r,{k:m.k,v:m.v}):m.cls==='missing'?bill.slip(jobs[1],'missing',r,{k:m.k}):null},
  {id:'beast',name:'Research it, then draw it',kinds:['facts','picture'],
    make(r,lv){const eyes=r.int(1,7),one=facts.make(r,lv,{look:eyes}),p=one.truth.f[1];return[one,picture.make(r,lv,{eyes,body:p.a,hatc:p.b,who:'the '+one.truth.beast})]},
    carry:(m,jobs,r)=>m.cls==='numbers'?{...picture.slip(jobs[1],'numbers',r),v:m.v,why:`${cap(NUM[jobs[1].truth.eyes])} eyes wanted. Page one said ${NUM[m.v]}.`}:m.cls==='mixup'?picture.slip(jobs[1],'mixup',r):null},
  {id:'dinner',name:'Seat them, then hear them out',kinds:['seating','plan'],
    make(r,lv){const one=seating.make(r,lv,{small:true});return[one,plan.make(r,lv,{who:r.some(one.truth.guests,3)})]},
    carry:(m,jobs,r)=>{if(m.cls!=='missing')return null;const k=jobs[1].truth.ev.findIndex(e=>e.name===m.v+"'s speech");return k<0?null:plan.slip(jobs[1],'missing',r,{k})}}];
