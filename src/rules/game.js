// The whole game with no page code. State is plain data, so it saves as JSON. Call step(g,seconds) and the actions below; read g.events.
import {rng,hash} from './rng.js';
import {KINDS,CLASSES,CHAINS} from './kinds.js';
import {CLIENTS} from './content.js';
import {WORKERS,GUESSED,ASK} from './workers.js';
import {TOOLS,OFFICES} from './tools.js';
export const RULES=2; // raise when a change would break a saved run
export const DAYS=6;
export const PACES={calm:.55,steady:.75,brisk:1.05}; // game seconds per real second
// "Fits you": the clock is set from how long this player's first dozen reads really take (later ones don't count, so getting quicker pays off). That way slow readers aren't punished and fast ones aren't bored
export function noteRead(g,secs){if(g.reads.length<12)g.reads.push(Math.min(30,secs))}
const fit=g=>{if(g.pacing!=='fit'||g.reads.length<3)return;const a=g.reads.slice().sort((x,y)=>x-y),m=a[a.length>>1];g.pace=Math.round(Math.max(.5,Math.min(1.15,6.2/m))*100)/100};
export const T={dayLen:100,rent:[40,85,155,230,295,360],jobs:[7,11,14,15,17,19],start:60,hurt:[0,6,11,19],glad:[0,1,2,4],rentX:{theatre:1.75,crowd:1.1,harbour:1.15,updates:1},pay:[0,11,17,28],
  board:4,patience:[70,62,58,56,54,52],blind:.5,other:.02,hot:6,tip:.6,holdWrong:4,checkSecs:4.2,lateTrust:1,
  slip:{rush:.34,dream:.36,show:.32,guess:.24,repeat:.6,tiredLater:.5,fretShow:.45}};
const R=g=>rng(g.rnd);
const say=(g,type,o={})=>{g.events.push({type,...o});if(g.events.length>400)g.events.splice(0,200)};
export const has=(g,t)=>g.tools.includes(t);

function deal(r,id,avoidBlind){return{id,blind:r.pick(CLASSES.filter(c=>c!==avoidBlind)),best:r.pick(Object.keys(KINDS)),state:'idle',job:null,page:null,t:0,need:0,row:0,rest:9,last:null,book:[],habitSeen:false,tell:null,wage:0}}

export function newRun({seed=1,office='round',daily=null,first=false,pacing='fit'}={}){
  const g={rules:RULES,seed,office,daily,first,rnd:{s:hash(seed+office)},day:0,phase:'day',clock:0,trust:T.start,money:0,earned:0,strikes:0,tools:[],chute:null,motto:null,streak:0,
    workers:[],pool:[],slips:[],due:[],mail:[],nextId:1,events:[],log:[],stats:{sent:0,right:0,wrong:0,blind:0,blindWrong:0,read:0,caught:0,falseFlag:0,walked:0,saved:0},today:null,offers:[],hire:null,over:null,pacing,pace:PACES[pacing]||.65,reads:[],mornings:[]};
  const r=R(g);let ids=r.shuffle(Object.keys(WORKERS));
  if(first)ids=['zip','tock','moss',...ids.filter(i=>!['zip','tock','moss'].includes(i))];
  g.pool=ids;const n=office==='crowd'?5:2;
  for(let i=0;i<n;i++)join(g,g.pool.shift());
  if(first){g.workers[0].blind='numbers';g.workers[1].blind='ps';g.workers[0].best='crate';g.workers[1].best='bill'}
  startDay(g);return g}

export function join(g,id){const r=R(g),taken=g.workers.map(w=>w.blind);let w=deal(r,id);for(let i=0;i<6&&taken.filter(b=>b===w.blind).length>0;i++)w=deal(r,id);g.workers.push(w);return w}

const kindsFor=(g)=>{const d=g.day+(g.office==='round'?0:1);return d<1?['picture','crate','bill']:d<2?['picture','crate','bill','plan','plan']:d<3?['picture','crate','bill','plan','facts','facts']:['picture','crate','bill','plan','facts','seating']};
const lvl=g=>g.day+(g.office==='round'?0:1);

function hearts(g,r){const d=g.day;let h=d===0?r.pick([1,1,1,2]):d<3?r.pick([1,1,1,2,2,3]):d<5?r.pick([1,1,2,2,3]):r.pick([1,2,2,3,3]);
  if(has(g,'rope'))h=Math.max(2,h);if(g.office==='theatre')h=Math.min(3,h+1);return h}

export function startDay(g){const r=R(g);g.phase='day';g.clock=0;g.running=!(g.first&&g.day===0);g.slips=[];g.due=[];g.mail=[];
  g.today={earned:0,sent:0,right:0,wrong:[],walked:0,trust0:g.trust};
  for(const w of g.workers)Object.assign(w,{state:'idle',job:null,page:null,row:0,rest:9,last:null,tell:null,t:0});
  if(g.workers.length)for(const w of g.workers)w.fresh=true;
  let n=T.jobs[g.day];if(has(g,'rope'))n=Math.round(n*.8);if(g.office==='theatre')n=Math.round(n*.85);
  const span=T.dayLen-24,ks=kindsFor(g),chainN=(g.office==='harbour'?1:0)+(g.day<3?0:g.day===3?1:g.day===4?2:2);
  const bag=[];while(bag.length<n)bag.push(...r.shuffle(ks));
  const cs=r.shuffle(CLIENTS);let c=0;const used=()=>{for(;;){const x=cs[c++%cs.length];if(!g.log.includes(x)||c>cs.length)return x}};
  const chainAt=new Set(r.some([...Array(Math.max(1,n-4)).keys()].map(i=>i+1),chainN));
  for(let i=0;i<n;i++){const at=i<2?(g.day===0&&i===1&&g.first?1:i*.6):(i-1)*span/(n-1)+r.next()*2,client=used(),h=hearts(g,r);g.log.push(client);if(g.log.length>30)g.log.shift();
    if(chainAt.has(i)){const ch=r.pick(CHAINS),jobs=ch.make(r,lvl(g)),hh=Math.max(2,h);
      g.due.push({at,slip:{id:g.nextId++,client,hearts:hh,pay:Math.round(payFor(g,hh)*1.9),kind:ch.kinds[0],job:jobs[0],chain:{id:ch.id,page:0,jobs,past:[]}}});i++;continue}
    const first=g.first&&g.day===0,kind=first?['picture','crate','bill'][i%3]:bag[i];
    g.due.push({at,slip:{id:g.nextId++,client,hearts:first&&i<2?1:h,pay:payFor(g,first&&i<2?1:h),kind,job:KINDS[kind].make(r,lvl(g))}})}
  if(has(g,'night')&&g.day>0){g.mornings=[];for(let i=0;i<2;i++){const w=r.pick(g.workers),kind=r.pick(ks),h=hearts(g,r),slip={id:g.nextId++,client:used(),hearts:h,pay:payFor(g,h),kind,job:KINDS[kind].make(r,lvl(g)),line:[]};g.mornings.push(finish(g,w,slip,true))}}else g.mornings=[];
  say(g,'day',{day:g.day});arrive(g)}
const payFor=(g,h)=>Math.round(T.pay[h]*(1+g.day*.07)*(has(g,'rope')?1.33:1)*(g.office==='harbour'?1.15:g.office==='theatre'?1.2:1));

function arrive(g){while(g.due.length&&g.due[0].at<=g.clock&&g.slips.length<T.board){const s=g.due.shift().slip;s.left=s.wait=T.patience[g.day]*(g.office==='theatre'?1.35:1);g.slips.push(s);say(g,'slip',{id:s.id})}
  // a quiet office pulls the next client in early
  if(g.running&&g.due.length&&!g.slips.length&&g.due[0].at-g.clock>2.5){const d=g.due[0].at-g.clock-2.5;for(const x of g.due)x.at-=d*.6}}

export const worker=(g,id)=>g.workers.find(w=>w.id===id);
export const secsFor=(g,w,slip,marks=0)=>{let s=KINDS[slip.kind].secs*WORKERS[w.id].pace;if(w.best===slip.kind)s*=.62;if(has(g,'coffee'))s*=.67;if(has(g,'motto'))s*=1.2;
  if(marks)s*=1.2+(marks-1)*.33;if(has(g,'stamps')&&w.last===slip.kind)s*=.5;return s};

// ---- what the player can do ----
export function give(g,slipId,wid,marks=[]){const w=worker(g,wid),i=g.slips.findIndex(s=>s.id===slipId);if(!w||w.state!=='idle'||i<0||g.phase!=='day')return false;
  const s=g.slips.splice(i,1)[0],r=R(g);s.line=marks.slice(0,has(g,'redpen')?9:1);
  if(w.rest>=6)w.row=0;w.row++;
  w.state='work';w.job=s;w.need=secsFor(g,w,s,s.line.length);w.t=0;w.stamped=has(g,'stamps')&&w.last===s.kind;w.tell=null;w.slip=false;
  const H=WORKERS[w.id].habit,P=T.slip;let p=0;
  if(H==='rush')p=P.rush;if(H==='dream')p=P.dream;if(H==='show')p=P.show;if(H==='tired')p=w.row>2?P.tiredLater:0;if(H==='repeat')p=w.last===s.kind?P.repeat:0;if(H==='fret')p=P.fretShow;
  if(has(g,'coffee')&&w.row>2&&H!=='fret')p=1-(1-p)*.6;
  if(g.first&&g.day===0&&w.fresh&&g.stats.sent===0)p=0;
  w.tellAt=r.chance(p)?w.need*(.3+r.next()*.2):null;w.tellKind=H==='fret'?'fret':H==='steady'||H==='guess'||(has(g,'coffee')&&w.row>2&&!['rush','dream','show'].includes(H)&&!(H==='tired'||w.last===s.kind&&H==='repeat'))?'shake':H;
  w.guess=H==='guess'&&r.chance(P.guess);w.fresh=false;
  if(!(g.first&&g.day===0&&!g.stats.sent))g.running=true;say(g,'give',{w:wid,id:slipId});return true}

function pickSlip(r,job,kind,classes,ban,have){for(const c of r.shuffle(classes)){if(have.some(m=>m.cls===c||kind==='seating'))continue;for(let k=0;k<4;k++){const m=KINDS[kind].slip(job,c,r);if(m&&!ban.includes(m.line)&&!have.some(h=>h.line===m.line))return m}}return null}

const off=(g,c)=>has(g,'calc')&&c==='numbers'||g.motto===c&&has(g,'motto');   // mistakes the office's tools rule out
function finish(g,w,slip,night){const r=R(g),kind=slip.kind,job=slip.job,ban=slip.line||[],slips=[];const W=WORKERS[w.id];
  const add=(classes)=>{const m=pickSlip(r,job,kind,classes.filter(c=>!off(g,c)),ban,slips);if(m&&slips.length<2){slips.push(m);return m}return null};
  if(slip.chain&&slip.chain.page>0){const ch=CHAINS.find(c=>c.id===slip.chain.id);for(const m of slip.chain.past){const q=ch.carry(m,slip.chain.jobs,r);if(q&&!slips.length){q.carried=true;slips.push(q)}}}
  const best=w.best===kind?.35:1,tut=g.first&&g.day===0&&g.nextTut!==2;
  if(tut){g.nextTut=(g.nextTut||0)+1;if(g.nextTut===1&&kind==='picture')add(['numbers'])}
  else{
    if(r.chance(T.blind*best))add([w.blind]);
    if(w.slip)add(CLASSES.filter(c=>c!==w.blind));
    if(w.guess&&!slips.length)w.guessed=!!add(CLASSES);
    if(has(g,'calc')&&r.chance(.13))add(['missing']);
    if(w.stamped&&r.chance(.28))add(['mixup']);
    for(const c of CLASSES)if(c!==w.blind&&r.chance(T.other*best))add([c])}
  let note=r.pick(W.done);if(w.guess&&w.guessed)note=r.pick(GUESSED);w.guess=w.guessed=false;
  return{id:slip.id,slip,slips,by:night?null:w.id,maker:w.id,read:false,found:[],marks:[],checked:null,age:0,gold:w.slip&&W.habit==='show',note:night?'Nobody signed this one.':note,hold:0,asked:false}}

export function nudge(g,wid){const w=worker(g,wid);if(!w||w.state!=='work'||w.checking)return false;
  if(w.tell&&w.tell!=='fret'){w.slip=false;w.tell=null;w.habitSeen=w.habitSeen||true;g.stats.saved++;if(w.tellKind==='rush')w.need+=1;say(g,'nudge',{w:wid,good:true})}
  else{w.t=Math.max(0,w.t-2);if(w.tell==='fret'){w.tell=null;w.habitSeen=true}say(g,'nudge',{w:wid,good:false})}return true}

export const pageOf=p=>KINDS[p.slip.kind].page(p.slip.job,p.slips);
export function holder(g,pid){return g.workers.find(w=>w.state==='ready'&&w.page&&w.page.id===pid)||null}
const findPage=(g,pid)=>{const w=holder(g,pid);return w?w.page:g.mornings.find(p=>p.id===pid)||null};
export {findPage};
export function open(g,pid){const p=findPage(g,pid);if(!p)return null;if(!p.read){p.read=true;g.stats.read++}return p}

const note=(g,w,o)=>{if(!w)return;w.book.push({day:g.day,...o});if(w.book.length>40)w.book.shift()};
export function flag(g,pid,target){const p=findPage(g,pid);if(!p||p.hold>0)return null;
  const k=p.slips.findIndex(m=>m.t.includes(target));
  if(k>=0){const m=p.slips.splice(k,1)[0];p.found.push(m);p.marks=[];g.stats.caught++;const w=p.by&&worker(g,p.maker);note(g,w,{kind:p.slip.kind,cls:m.cls,how:m.carried?'copied':'you'});say(g,'caught',{pid,cls:m.cls,why:m.why,w:p.maker});return m}
  p.hold=T.holdWrong;g.stats.falseFlag++;p.marks=p.marks.filter(x=>x!==target);say(g,'fine',{pid,target,w:p.maker});return false}

export function ask(g,pid){const p=findPage(g,pid);if(!p||!has(g,'sure')||p.asked)return null;p.asked=true;const r=R(g),n=WORKERS[p.maker].nerve;let text;
  if(n==='honest'){if(p.slips.length){p.marks=[p.slips[0].t[0]];text=r.pick(ASK.honestBad)}else text=r.pick(ASK.honestGood)}
  else if(n==='proud')text=r.pick(ASK.proud);
  else{text=r.pick(ASK.nervous);if(p.slips.length&&r.chance(.5))p.slips.splice(0,1);else{const m=pickSlip(r,p.slip.job,p.slip.kind,CLASSES.filter(c=>!off(g,c)),p.slip.line||[],p.slips);if(m)p.slips.push(m)}}
  p.note=text;p.hold=1;say(g,'ask',{pid});return text}

export const canCheck=g=>g.day>=2||g.office==='crowd';
export function pass(g,pid,toId){const from=holder(g,pid),p=findPage(g,pid),to=worker(g,toId);if(!p||!to||to.state!=='idle'||!canCheck(g)||p.maker===toId&&p.by)return false;
  if(from){from.state='idle';from.page=null;from.rest=0}else g.mornings=g.mornings.filter(x=>x!==p);
  if(to.rest>=6)to.row=0;to.row++;
  Object.assign(to,{state:'work',job:p.slip,checking:p,t:0,need:T.checkSecs*WORKERS[to.id].pace,tellAt:null,tell:null,slip:false});say(g,'pass',{w:toId,pid});return true}

// a page sent soon after it's finished earns a tip; passing it to another worker lets it go cold
export const isHot=p=>!!p.by&&!p.checked&&p.age<T.hot;
export function send(g,pid){const w=holder(g,pid),p=findPage(g,pid);if(!p||p.hold>0)return false;
  if(w){w.state='idle';w.page=null;w.rest=0}else g.mornings=g.mornings.filter(x=>x!==p);out(g,p,isHot(p)?1+T.tip:1);return true}

function out(g,p,bonus){const s=p.slip;g.running=true;g.stats.sent++;g.today.sent++;if(!p.read&&!p.checked)g.stats.blind++;
  if(s.chain&&s.chain.page===0){const next={...s,id:g.nextId++,kind:CHAINS.find(c=>c.id===s.chain.id).kinds[1],job:s.chain.jobs[1],left:Math.max(s.left||0,42),wait:Math.max(s.left||0,42),line:[],chain:{...s.chain,page:1,past:p.slips,blind1:!p.read,maker1:p.maker}};
    g.slips.unshift(next);say(g,'page2',{id:next.id,from:p.id});
    if(p.slips.length)note(g,p.by&&worker(g,p.maker),{kind:s.kind,hidden:true,cls:p.slips[0].cls,how:'later',pid:next.id});return}
  g.mail.push({at:g.clock+2.4,p,bonus,tip:bonus===1+T.tip})}

function land(g,{p,bonus,tip}){const s=p.slip,r=R(g),w=p.by&&worker(g,p.maker);const past=(s.chain?s.chain.past:[]).filter(m=>!p.found.some(f=>f.carried)&&!p.slips.some(q=>q.carried)||m.cls==='ps'||m.cls==='extra');
  const bad=[...p.slips,...past.map(m=>({...m,why:'On page one: '+m.why,first:true}))],by=bad[0]&&bad[0].first?s.chain.maker1:p.maker;let pay=Math.round(s.pay*bonus);
  if(s.chain){const a=worker(g,s.chain.maker1);if(a)for(const b of a.book)if(b.pid===s.id)delete b.hidden}
  if(!bad.length){g.stats.right++;g.today.right++;if(has(g,'bell')){pay=Math.round(pay*(1+Math.min(10,g.streak)*.1));g.streak++}
    g.money+=pay;g.earned+=pay;g.today.earned+=pay;const up=T.glad[s.hearts];g.trust=Math.min(100,g.trust+up);if(!p.found.length)note(g,w,{kind:s.kind,cls:'ok',how:p.read?'you':'client'});
    say(g,'happy',{client:s.client,pay,up,tip,kind:s.kind,w:p.maker,pid:p.id});return}
  g.stats.wrong++;if(!p.read)g.stats.blindWrong++;pay=has(g,'refund')?-pay:0;let hurt=T.hurt[s.hearts]*(1+(bad.length-1)*.4);if(has(g,'refund'))hurt*=.5;if(has(g,'bell')){hurt+=5;g.streak=0}hurt=Math.round(hurt);
  g.trust=Math.max(0,g.trust-hurt);g.money+=pay;g.earned+=pay;g.today.earned+=pay;
  for(const m of p.slips)note(g,w,{kind:s.kind,cls:m.cls,how:m.carried?'copied':'client'});
  g.today.wrong.push({client:s.client,w:p.by&&by,cls:bad[0].cls,why:bad[0].why,hurt,read:bad[0].first?!s.chain.blind1:p.read,hearts:s.hearts,kind:s.kind,checked:p.checked});
  say(g,'angry',{client:s.client,hurt,pay,cls:bad[0].cls,why:bad[0].why,kind:s.kind,w:by,pid:p.id});
  if(g.trust<=0)end(g,'trust')}

export function setChute(g,wid){if(has(g,'chute'))g.chute=g.chute===wid?null:wid}
export function setMotto(g,c){if(has(g,'motto'))g.motto=c}

export function step(g,dt){if(g.phase!=='day')return;
  for(const w of g.workers){if(w.page){w.page.age+=dt;if(w.page.hold>0)w.page.hold=Math.max(0,w.page.hold-dt)}}
  for(const p of g.mornings)if(p.hold>0)p.hold=Math.max(0,p.hold-dt);
  for(const w of g.workers){
    if(w.state==='idle'){w.rest+=dt;continue}
    if(w.state!=='work')continue;
    w.t+=dt*(w.tell==='rush'?1.8:1);
    if(w.tellAt!=null&&w.t>=w.tellAt){w.tellAt=null;w.tell=w.tellKind;w.slip=w.tell!=='fret';say(g,'tell',{w:w.id,kind:w.tell})}
    if(w.t>=w.need){
      if(w.checking){const p=w.checking,r=R(g);w.checking=null;w.job=null;p.checked=w.id;p.marks=[];
        for(const m of p.slips)if(m.cls!==w.blind&&r.chance(.93))p.marks.push(m.t[m.t.length>1&&m.t[1][0]==='w'?1:0]);
        if(!p.marks.length&&r.chance(WORKERS[w.id].habit==='fret'?.4:.04)){const all=p.slip.job.lines.map(l=>'n:'+l.id).filter(t=>!p.slips.some(m=>m.t.includes(t)));p.marks.push(r.pick(all))}
        p.note=p.marks.length?'Look at the part I circled.':'I see nothing wrong.';p.gold=false;w.state='ready';w.page=p;say(g,'checked',{w:w.id,pid:p.id,found:p.marks.length});continue}
      const p=finish(g,w,w.job);w.last=w.job.kind;w.state='ready';w.page=p;w.job=null;if(w.tell){w.habitSeen=true;w.tell=null}w.slip=false;
      if(g.chute===w.id&&has(g,'chute')){w.state='idle';w.page=null;w.rest=0;say(g,'chute',{w:w.id});out(g,p,1.5)}
      else say(g,'done',{w:w.id,pid:p.id})}}
  if(!g.running)return;
  g.clock+=dt;
  for(const s of g.slips.slice()){s.left-=dt;if(s.left<=0){g.slips.splice(g.slips.indexOf(s),1);g.stats.walked++;g.today.walked++;g.trust=Math.max(0,g.trust-T.lateTrust*s.hearts);say(g,'walk',{client:s.client,id:s.id});if(g.trust<=0)return end(g,'trust')}}
  for(const m of g.mail.slice())if(m.at<=g.clock){g.mail.splice(g.mail.indexOf(m),1);land(g,m);if(g.phase==='over')return}
  arrive(g);
  const quiet=!g.due.length&&!g.slips.length&&!g.mail.length&&!g.mornings.length&&g.workers.every(w=>w.state==='idle');
  if(quiet||g.clock>=T.dayLen){while(g.mail.length){land(g,g.mail.shift());if(g.phase==='over')return}dusk(g)}}

export const rentOn=(g,d)=>Math.round(T.rent[d]*(T.rentX[g.office]||1)*(g.first?.85:1)/5)*5;
export const rentOf=g=>rentOn(g,g.day)+g.workers.reduce((a,w)=>a+w.wage,0);
function dusk(g){const r=R(g),rent=rentOf(g);g.today.rent=rent;g.today.unsent=g.workers.filter(w=>w.state!=='idle').length+g.slips.length+g.mornings.length;g.slips=[];g.due=[];g.mornings=[];
  for(const w of g.workers)Object.assign(w,{state:'idle',job:null,page:null,checking:null,tell:null});
  if(g.money>=rent)g.money-=rent;else{g.strikes++;g.today.missed=rent-g.money;g.money=0;if(g.strikes>1)return end(g,'rent')}
  if(g.day===DAYS-1)return end(g,'won');
  g.phase='evening';g.offers=r.some(Object.keys(TOOLS).filter(t=>!has(g,t)&&(t!=='reset'||g.workers.some(w=>w.book.some(b=>b.cls!=='ok'&&!b.hidden)))),3);
  if(g.day<2&&g.workers.length<3+g.day){g.hire=null;g.joining=g.pool.shift()}else{g.joining=null;g.hire=g.pool.length&&g.workers.length<5?{id:g.pool[0],cost:40,wage:12+g.day*4}:null}
  say(g,'evening',{})}
export function buy(g,t){const c=TOOLS[t];if(g.phase!=='evening'||!g.offers.includes(t)||g.money<c.cost)return false;g.money-=c.cost;g.offers=g.offers.filter(x=>x!==t);
  if(t==='reset'){const w=worst(g);retrain(g,w);g.wiped=w.id;say(g,'reset',{w:w.id})}else{g.tools.push(t);if(t==='motto')g.motto=CLASSES[0];if(t==='chute')g.chute=null}say(g,'buy',{t});return true}
export const worst=g=>g.workers.slice().sort((a,b)=>errs(b)-errs(a))[0];
const errs=w=>w.book.filter(b=>b.cls!=='ok'&&!b.hidden&&b.how!=='copied').length;
function retrain(g,w){const r=R(g),b=w.blind;const n=deal(r,w.id,b);w.blind=n.blind;w.best=n.best;w.book=[]}
export function hire(g){if(g.phase!=='evening'||!g.hire||g.money<g.hire.cost)return false;g.money-=g.hire.cost;const w=join(g,g.pool.shift());w.wage=g.hire.wage;g.hire=null;say(g,'hired',{w:w.id});return true}
export function nextDay(g){if(g.phase!=='evening')return;if(g.joining){join(g,g.joining);g.joining=null}g.day++;g.updated=g.wiped||null;g.wiped=null;fit(g);
  if(g.day===4||g.office==='updates'){const w=R(g).pick(g.workers);retrain(g,w);g.updated=w.id}startDay(g)}
function end(g,why){g.phase='over';g.over=why;g.score=Math.max(0,Math.round(g.earned*(.5+g.trust/100)));g.stars=why!=='won'?0:g.trust>=85?3:g.trust>=60?2:1;say(g,'over',{why})}
