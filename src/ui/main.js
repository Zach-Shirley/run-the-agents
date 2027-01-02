import * as G from '../rules/game.js';
import {hash} from '../rules/rng.js';
import {CLASSES,CLASS_NAME,KINDS} from '../rules/kinds.js';
import {WORKERS} from '../rules/workers.js';
import {TOOLS,OFFICES} from '../rules/tools.js';
import {HAPPY,ANGRY,WALKED} from '../rules/content.js';
import {bot,TINT,kindIcon,mark,heart,hearts} from './art.js';
import {note,draw,title,esc} from './pages.js';
import * as snd from './sound.js';
const $=s=>document.querySelector(s),el=(t,c,h='')=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e};
const KEY='run-the-agents:v1',Q=new URLSearchParams(location.search);
const pick=a=>a[Math.floor(Math.random()*a.length)];

// ---------- saved things ----------
const fresh=()=>({run:null,best:{},wins:0,runs:0,daily:{},seen:{},vol:.7,muted:false,pacing:'fit'});
let S=fresh();try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object')S={...S,...o};if(S.run&&(S.run.rules!==G.RULES||!Array.isArray(S.run.workers)))S.run=null}catch{}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const keep=()=>{if(g&&g.phase!=='over'){S.run=g}else S.run=null;store()};
if(Q.has('mute'))S.muted=true;
snd.setSound(S);

let g=null,paused=false,sheet=null,cells=new Map(),slipEls=new Map(),news=[],newsT=0,lastSave=0,keysUsed=false;
$('#trustIc').innerHTML=heart;

// ---------- the ring ----------
const SPOTS={wide:{1:[[50,50]],2:[[24,50],[76,50]],3:[[20,36],[80,36],[50,74]],4:[[20,26],[80,26],[20,73],[80,73]],5:[[17,25],[83,25],[50,21],[23,73],[77,73]]},
  tall:{1:[[50,50]],2:[[27,42],[73,58]],3:[[27,22],[73,38],[34,70]],4:[[26,22],[74,22],[26,69],[74,69]],5:[[24,13],[76,13],[50,43],[24,73],[76,73]]},
  low:{1:[[50,56]],2:[[30,56],[70,56]],3:[[18,56],[50,56],[82,56]],4:[[13,56],[38,56],[62,56],[87,56]],5:[[10,56],[30,56],[50,56],[70,56],[90,56]]}};
function buildRing(){const r=$('#ring');r.innerHTML='';cells.clear();
  g.workers.forEach((w,i)=>{const c=el('div','cell');c.dataset.id=w.id;c.style.setProperty('--tint',TINT[w.id]);
    c.innerHTML=`<button class="who" aria-label="${WORKERS[w.id].name}"><span class="glow"></span><svg class="arc" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/><circle class="go" cx="50" cy="50" r="46" pathLength="100"/></svg>${bot(w.id)}<span class="fx"></span><span class="nm">${WORKERS[w.id].name}<kbd>${'qwert'[i]}</kbd></span><span class="rec"></span></button><div class="say"></div><div class="acts"><button class="open">Open</button><button class="blind">Send</button><i class="hot"></i></div>`;
    r.append(c);cells.set(w.id,{c,who:c.querySelector('.who'),go:c.querySelector('.go'),say:c.querySelector('.say'),fx:c.querySelector('.fx'),rec:c.querySelector('.rec'),acts:c.querySelector('.acts'),st:'',sayT:0})});
  place()}
function place(){const s=$('#stage').getBoundingClientRect();if(!g||!s.width)return;const n=g.workers.length,m=s.height<370?'low':s.width<s.height*1.05?'tall':'wide';document.body.dataset.shape=m;
  const size=m==='low'?Math.min(s.width/n*.92,s.height*.62,130):m==='tall'?Math.min(s.width*.34,s.height/(n>2?4.700:3.600),150):Math.min(s.width*.2,s.height/3.500,185);
  $('#ring').style.setProperty('--cell',size+'px');g.workers.forEach((w,i)=>{const [x,y]=SPOTS[m][n][i],c=cells.get(w.id).c;c.style.left=x+'%';c.style.top=y+'%'})}
addEventListener('resize',place);
const FX={rush:'»»',dream:'<svg viewBox="0 0 24 20"><path d="M12 10C8 0 0 2 3 9c1 2 4 3 9 1C16 0 24 2 21 9c-1 2-4 3-9 1zM12 10c-5 0-7 5-5 8 2 1 5-3 5-8zm0 0c5 0 7 5 5 8-2 1-5-3-5-8z" fill="#ffb3e6"/></svg>',tired:'z z z',show:'✦ ✦',repeat:'again!',shake:'≋≋',fret:'!!!'};
function mood(w){if(w.state==='ready')return 'happy';if(w.state==='work'){if(w.tell)return{rush:'wide',dream:'side',tired:'shut',show:'happy',repeat:'open',shake:'wide',fret:'wide'}[w.tell];return 'down'}return 'open'}
function setSay(id,t,secs=2.600){const c=cells.get(id);if(!c)return;c.say.textContent=t;c.say.classList.toggle('on',!!t);c.sayT=secs}
function paintRing(dt){for(const w of g.workers){const k=cells.get(w.id);if(!k)continue;const hot=w.page&&G.isHot(w.page);
  const st=[w.state,w.tell||'',w.checking?'chk':'',hot?'hot':'',g.chute===w.id?'ch':''].join();
  if(st!==k.st){k.st=st;k.c.className=`cell is-${w.state} ${w.tell?'tell tell-'+w.tell:''} ${hot?'is-hot':''} ${w.checking?'is-check':''} ${g.chute===w.id?'is-chute':''}`;k.fx.innerHTML=w.tell?FX[w.tell]:'';
    k.who.setAttribute('aria-label',`${WORKERS[w.id].name}, ${w.state==='idle'?'free':w.state==='work'?(w.tell?'working, something is off':'working'):'page finished'}`)}
  k.c.dataset.mood=mood(w);const rk=w.book.length+'/'+known(w).length;if(k.rk!==rk){k.rec.innerHTML=strip(known(w).slice(-5));if(k.rk!==undefined)k.rec.lastElementChild?.classList.add('new');k.rk=rk}
  if(w.state==='work')k.go.style.strokeDashoffset=(100-Math.min(100,w.t/w.need*100)).toFixed(1);
  if(k.sayT>0&&(k.sayT-=dt)<=0)k.say.classList.remove('on')}}

// ---------- waiting clients ----------
function paintTray(){const t=$('#tray');const ids=new Set(g.slips.map(s=>s.id));
  for(const [id,e] of slipEls)if(!ids.has(id)){slipEls.delete(id);e.classList.add('gone');setTimeout(()=>e.remove(),220)}
  g.slips.forEach((s,i)=>{let e=slipEls.get(s.id);if(!e){e=el('button','slip');e.dataset.id=s.id;e.innerHTML=`${title(s)}<span class="fuse"><i></i></span><kbd></kbd>`;slipEls.set(s.id,e);const live=[...t.children].filter(x=>!x.classList.contains('gone'));live[i]?t.insertBefore(e,live[i]):t.append(e)}
    e.querySelector('kbd').textContent=i+1;const f=s.left/s.wait;e.querySelector('.fuse i').style.transform=`scaleX(${f.toFixed(3)})`;e.classList.toggle('late',s.left<14)});
  t.classList.toggle('empty',!g.slips.length)}

// ---------- the top line ----------
let shown={};const put=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}};
function paintBar(){put('n',g.day,v=>$('#nightNo').textContent=`Night ${v+1} of ${G.DAYS}`);
  $('.sky').classList.toggle('dawn',g.clock>G.T.dayLen-14);$('#moon').style.left=Math.min(100,g.clock/G.T.dayLen*100)+'%';
  put('t',Math.round(g.trust),(v)=>{$('#trustNo').textContent=v;$('#trustBar').style.width=v+'%';$('#trustBox').classList.toggle('low',v<=25)});
  const rent=G.rentOf(g);put('c',g.money+'/'+rent,()=>{$('#cashNo').textContent='$'+g.money;$('#rentNo').textContent='of $'+rent+' rent';$('#cashBar').style.width=Math.max(0,Math.min(100,g.money/rent*100))+'%';$('#cashBar').parentNode.parentNode.classList.toggle('paid',g.money>=rent)})}
function bump(id,cls){const e=$(id);e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls)}

// ---------- news from clients: one at a time, bad news first ----------
function tell(o){if(o.bad){news=news.filter(n=>n.bad);news.unshift(o);if(!cur||!cur.bad)newsT=0}else{if(news.length>1)news=news.filter(n=>n.bad);news.push(o)}}
let cur=null;
function paintNews(dt){newsT-=dt;if(newsT>0)return;const n=$('#news');cur=news.shift()||null;if(!cur){n.className='';return}
  n.innerHTML=cur.html;n.className='';void n.offsetWidth;n.className='on '+(cur.bad?'bad':'good');newsT=cur.bad?5.200:2}

// ---------- the sheet: giving a job, reading a page, or a worker's notebook ----------
const openSheet=(o)=>{sheet=o;document.body.classList.add('sheeted');$('#veil').hidden=false;$('#sheet').hidden=false;$('#sheet').className=o.type;paintSheet();const f=$('#sheet .focus');f&&f.focus({preventScroll:true})};
function closeSheet(){if(!sheet)return;sheet=null;document.body.classList.remove('sheeted');$('#veil').hidden=true;$('#sheet').hidden=true;$('#sheet').innerHTML='';coach()}
const tally=w=>{const n={};for(const b of w.book)if(!b.hidden&&b.how!=='copied')n[b.cls]=(n[b.cls]||0)+1;return n};
// What you have seen of a worker so far, oldest first. Nothing here is a hint: only results you already know.
const known=w=>w.book.filter(b=>!b.hidden&&b.how!=='copied');
const strip=l=>l.map(b=>`<i class="rc ${b.cls==='ok'?'ok':''}">${mark(b.cls)}</i>`).join('');
const usual=w=>{const n=tally(w),c=CLASSES.filter(c=>n[c]).sort((a,b)=>n[b]-n[a]);return c.length&&n[c[0]]>1&&n[c[0]]>(n[c[1]]||0)?c[0]:null};
const past=w=>{const n=tally(w),c=CLASSES.filter(c=>n[c]).sort((a,b)=>n[b]-n[a]).slice(0,2);return c.length||n.ok?`<span class="past"><small>${WORKERS[w.id].name} so far</small>${c.map(c=>`<span><i class="rc">${mark(c)}</i><b>${CLASS_NAME[c]}${n[c]>1?' ×'+n[c]:''}</b></span>`).join('')}${n.ok?`<span><i class="rc ok">${mark('ok')}</i><b class="ok">right${n.ok>1?' ×'+n.ok:''}</b></span>`:''}</span>`:''};
const verdict=w=>{const l=known(w),bad=l.filter(b=>b.cls!=='ok').length,u=usual(w);return u?`<small class="no">Look for: ${CLASS_NAME[u]}</small>`:l.length>2&&!bad?'<small class="yes">No mistakes yet</small>':l.length>2?`<small>${l.length-bad} of ${l.length} right so far</small>`:'<small>Too early to tell</small>'};
const DOES={numbers:'miscounts',missing:'forgets',extra:'invents',mixup:'mixes up',ps:'skips P.S.'};
const tallyHtml=w=>{const n=tally(w),c=CLASSES.filter(c=>n[c]).sort((a,b)=>n[b]-n[a])[0];return `<span class="tl">${c?`<span>${DOES[c]} ${n[c]}</span>`:''}${n.ok?`<span class="ok">right ${n.ok}</span>`:''}${!c&&!n.ok?'<span class="new">new to you</span>':''}</span>`};
function faces(mode){return `<div class="faces ${mode}">${g.workers.map((w,i)=>`<button class="fc" data-w="${w.id}" style="--tint:${TINT[w.id]}">${bot(w.id)}<span class="nm">${WORKERS[w.id].name}</span><span class="tlw"></span></button>`).join('')}</div>`}
function paintFaces(){if(!sheet||sheet.type==='book')return;for(const f of document.querySelectorAll('#sheet .fc')){const w=G.worker(g,f.dataset.w);if(!w)continue;const mine=sheet.type==='read'&&w.page&&w.page.id===sheet.pid;
  const can=sheet.type==='give'?w.state==='idle':w.state==='idle'&&G.canCheck(g)&&sheet.maker!==w.id;
  const c=`fc is-${w.state} ${w.tell?'tell':''} ${can?'can':''} ${mine?'mine':''}`;if(f.className!==c){f.className=c;f.dataset.mood=mood(w);f.setAttribute('aria-label',WORKERS[w.id].name+(can?(sheet.type==='give'?', give it the job':', ask it to check this'):w.tell?', something is off, tap it':w.state==='ready'?', page finished':', busy'))}
  f.dataset.mood=mood(w);const t=f.querySelector('.tlw'),h=sheet.type==='give'?tallyHtml(w):can?'<span class="tl new">check this</span>':w.tell?'<span class="tl new">tap it!</span>':w.state==='ready'&&!mine?'<span class="tl new">open its page</span>':'';if(t.dataset.h!==h){t.dataset.h=h;t.innerHTML=h}}}
function paintSheet(){const s=$('#sheet');if(!sheet)return;
  if(sheet.type==='give'){const q=g.slips.find(x=>x.id===sheet.id);if(!q)return closeSheet();const pen=G.has(g,'redpen');
    s.innerHTML=`<div class="hd">${title(q)}<button class="x" aria-label="Close">×</button></div><div class="ask">${note(q,{marks:sheet.marks})}<p class="tip">${g.day>0||S.seen.pen?(pen?'Underline lines you want done right. Each one slows the work.':'Tap a line to underline it. That line won\'t go wrong.'):''}</p></div><p class="tip to">Give it to</p>${faces('give')}`}
  if(sheet.type==='read'){const p=G.findPage(g,sheet.pid);if(!p)return closeSheet();const w=WORKERS[p.maker],chk=p.checked&&WORKERS[p.checked],sign=chk||w,who=p.by||p.checked;
    s.innerHTML=`<div class="hd">${title(p.slip)}<button class="x" aria-label="Put it back">×</button>${p.by&&G.worker(g,p.by)?past(G.worker(g,p.by)):''}</div>
     <div class="pair"><div class="ask"><h3>They asked for</h3>${note(p.slip,{marks:p.slip.line||[],tap:'f'})}</div><div class="page ${p.gold?'gold':''}"><h3>${p.by?esc(w.name)+' made':'Somebody made'}</h3><div class="art">${draw(p.slip.kind,G.pageOf(p))}</div></div></div>
     <div class="foot"><div class="word">${who?`<span class="tinybot" data-mood="${p.hold>0?'flat':'open'}">${bot(p.checked||p.maker)}</span>`:''}<q>${esc(p.note)}</q></div>
     <div class="do">${G.has(g,'sure')?`<button class="btn sure" ${p.asked?'disabled':''}>Are you sure?</button>`:''}<button class="btn main send focus">Send it<kbd>s</kbd></button></div></div>${G.canCheck(g)?`<p class="tip to">Or have a free worker check it</p>${faces('read')}`:''}`;
    circle(p.marks,'chk')}
  if(sheet.type==='book'){const w=G.worker(g,sheet.w),W=WORKERS[w.id],b=w.book.filter(x=>!x.hidden).slice(-12).reverse(),n=tally(w);
    s.innerHTML=`<div class="hd"><span class="big">${bot(w.id)}</span><span class="tt"><b>${W.name}</b><small>${w.habitSeen?W.seen:'Still getting to know it.'}</small></span><button class="x" aria-label="Close">×</button></div>
    <div class="sum">${CLASSES.map(c=>`<span class="${n[c]?'':'nil'}">${mark(c)}<b>${n[c]||0}</b><small>${CLASS_NAME[c]}</small></span>`).join('')}<span class="${n.ok?'okk':'nil'}">${mark('ok')}<b>${n.ok||0}</b><small>right</small></span></div>
    <ol class="log">${b.map(x=>`<li class="${x.cls==='ok'?'ok':''}">${kindIcon(x.kind)}<span>${KINDS[x.kind].name}</span>${mark(x.cls)}<em>${x.cls==='ok'?'right':x.how==='copied'?'copied it from page one':CLASS_NAME[x.cls]}</em></li>`).join('')||'<li class="none">Nothing yet. Give it a job and watch.</li>'}</ol>
    ${G.has(g,'chute')?`<button class="btn chute ${g.chute===w.id?'on':''}">${g.chute===w.id?'Take it off the chute':'Put it on the chute'}</button>`:''}`}
  paintFaces()}
function circle(ts,cls){for(const t of ts||[]){const e=document.querySelector(`#sheet [data-t="${t}"]`);e&&e.classList.add('ring',cls)}}

const secs=()=>performance.now()/1000;
function openPage(pid){if(!G.findPage(g,pid))return;const p=G.open(g,pid);snd.play('open');openSheet({type:'read',pid,maker:p.maker,t0:secs()});coach()}
function doSend(pid){const p=G.findPage(g,pid);if(!p)return;if(p.hold>0)return;if(sheet&&sheet.t0&&!sheet.timed)G.noteRead(g,secs()-sheet.t0);if(G.send(g,pid)){snd.play('send');flush();if(sheet)closeSheet();S.seen.sent=(S.seen.sent||0)+1}coach()}
function doFlag(t){const p=G.findPage(g,sheet.pid);if(!p||p.hold>0||sheet.lock)return;const e=document.querySelector(`#sheet [data-t="${t}"]`);
  if(!sheet.timed){sheet.timed=true;G.noteRead(g,secs()-sheet.t0)}
  const m=G.flag(g,p.id,t);if(m){snd.play('caught');e&&e.classList.add('ring','hit1');for(const o of m.t)if(o!==t){const q=document.querySelector(`#sheet [data-t="${o}"]`);q&&q.classList.add('ring','hit2')}
    sheet.lock=true;p.note=WORKERS[p.maker].oops;const s=sheet;$('#sheet .word q').textContent=m.why;$('#sheet .word').className='word good';S.seen.caught=true;
    setTimeout(()=>{if(sheet!==s)return;s.lock=false;paintSheet();$('#sheet .word').className='word good';$('#sheet .word q').textContent='Fixed. '+m.why;$('#sheet .art').classList.add('fixed');const b=$('#sheet .send');b&&b.focus({preventScroll:true});coach()},950)}
  else if(m===false){snd.play('nope');e&&e.classList.add('nah');$('#sheet .word').className='word nah';$('#sheet .word q').textContent=pick(['That bit is right. Let me explain why, at length…','No, that\'s what they asked for. Look, I\'ll read it out…','That is correct. I made a chart about it…']);sheet.wait=true}}
function doGive(wid){const w=G.worker(g,wid);if(!w)return;if(w.state==='idle'){if(G.give(g,sheet.id,wid,sheet.marks)){snd.play('give');if(sheet.marks.length)S.seen.pen=2;closeSheet()}}else if(w.tell)doNudge(wid);else if(w.state==='ready')openPage(w.page.id)}
function doNudge(wid){const w=G.worker(g,wid),had=w&&w.tell;if(G.nudge(g,wid)){const good=had&&had!=='fret';snd.play(good?'nudge':'nope');setSay(wid,good?WORKERS[wid].sorry:had==='fret'?WORKERS.mabel.sorry:pick(['I was working!','Hm? Lost my place.','What? What?']));if(good)S.seen.nudge=true;const c=cells.get(wid).c;c.classList.remove('jolt');void c.offsetWidth;c.classList.add('jolt');coach()}}
function tapWorker(id){const w=G.worker(g,id);if(!w)return;if(w.state==='ready')openPage(w.page.id);else if(w.state==='work')doNudge(id);else{snd.play('tap');openSheet({type:'book',w:id})}}

$('#ring').addEventListener('click',e=>{if(!live())return;const c=e.target.closest('.cell');if(!c||c.classList.contains('dragged'))return;const w=G.worker(g,c.dataset.id);if(e.target.closest('.blind')){if(w.page)doSend(w.page.id)}else tapWorker(c.dataset.id)});
$('#sheet').addEventListener('click',e=>{if(!sheet||!g)return;if(e.target.closest('.x')){snd.play('tap');return closeSheet()}
  if(sheet.type==='give'){const l=e.target.closest('.line');if(l){const id=l.dataset.t.slice(2),i=sheet.marks.indexOf(id);if(i>=0)sheet.marks.splice(i,1);else{if(!G.has(g,'redpen'))sheet.marks.length=0;sheet.marks.push(id)}snd.play('line');S.seen.pen=S.seen.pen||1;for(const q of document.querySelectorAll('#sheet .line')){const on=sheet.marks.includes(q.dataset.t.slice(2));q.classList.toggle('under',on);q.setAttribute('aria-pressed',on)}return}
    const f=e.target.closest('.fc');if(f)doGive(f.dataset.w);return}
  if(sheet.type==='read'){if(e.target.closest('.send'))return doSend(sheet.pid);
    if(e.target.closest('.sure')){const p=G.findPage(g,sheet.pid);if(p&&p.hold<=0&&G.ask(g,sheet.pid)){snd.play('tap');paintSheet()}return}
    const f=e.target.closest('.fc');if(f){const w=G.worker(g,f.dataset.w);if(w.tell)doNudge(w.id);else if(w.state==='ready'&&w.page.id!==sheet.pid)openPage(w.page.id);else if(w.state==='idle'&&G.pass(g,sheet.pid,w.id)){snd.play('give');S.seen.pass=true;closeSheet()}return}
    const h=e.target.closest('.hit');if(h)doFlag(h.dataset.t);return}
  if(sheet.type==='book'&&e.target.closest('.chute')){G.setChute(g,sheet.w);snd.play('buy');paintSheet()}});
$('#veil').addEventListener('click',()=>{if(sheet&&!sheet.lock)closeSheet()});

// slips: tap to read the request, or drag straight onto a worker
let drag=null;
$('#tray').addEventListener('pointerdown',e=>{const b=e.target.closest('.slip');if(!b||!live()||e.button)return;drag={b,id:+b.dataset.id,x:e.clientX,y:e.clientY,on:false,pid:e.pointerId}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pid)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.on&&Math.hypot(dx,dy)>12){if(e.pointerType==='touch'&&Math.abs(dx)>Math.abs(dy)*1.300&&document.body.dataset.shape!=='wide'){drag=null;return}drag.on=true;drag.ghost=drag.b.cloneNode(true);drag.ghost.classList.add('ghost');document.body.append(drag.ghost);drag.b.classList.add('lifted')}
  if(drag.on){e.preventDefault();drag.ghost.style.transform=`translate(${e.clientX-90}px,${e.clientY-30}px) rotate(-3deg)`;const c=under(e);for(const [id,k] of cells)k.c.classList.toggle('over',c===id&&G.worker(g,id).state==='idle')}});
const under=e=>{for(const [id,k] of cells){const r=k.c.getBoundingClientRect();if(e.clientX>r.left-8&&e.clientX<r.right+8&&e.clientY>r.top-8&&e.clientY<r.bottom+8)return id}return null};
const drop=(e,ok)=>{if(!drag||e.pointerId!==drag.pid)return;const d=drag;drag=null;if(!d.on)return;d.ghost.remove();d.b.classList.remove('lifted');for(const k of cells.values())k.c.classList.remove('over');justDragged=performance.now();if(!ok||!g||g.phase!=='day')return;const id=under(e);if(id&&G.give(g,d.id,id,[])){snd.play('give');coach()}};
let justDragged=0;addEventListener('pointerup',e=>drop(e,true));addEventListener('pointercancel',e=>drop(e,false));
$('#tray').addEventListener('click',e=>{const b=e.target.closest('.slip');if(!b||!live()||performance.now()-justDragged<120)return;snd.play('open');openSheet({type:'give',id:+b.dataset.id,marks:[]});coach()});

// ---------- keyboard ----------
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(!keysUsed&&!['Shift'].includes(e.key)){keysUsed=true;document.body.classList.add('keys')}snd.wake();if(e.repeat)return;const k=e.key.toLowerCase();
  if(k==='m'){S.muted=!S.muted;snd.setSound(S);store();return}
  if(k==='p'&&g&&g.phase==='day'){paused?resume():pause();return}
  if(k==='escape'){if(sheet)closeSheet();else if(paused)resume();else if(live())pause();return}
  if(!live()){return}
  const wi='qwert'.indexOf(k),w=wi>=0&&g.workers[wi];
  if(sheet){if(k==='s'&&sheet.type==='read'){doSend(sheet.pid);return}
    if(w){const f=document.querySelector(`#sheet .fc[data-w="${w.id}"]`);f&&f.click();return}
    if(/^[1-9]$/.test(k)){const l=document.querySelectorAll('#sheet .line')[+k-1];l&&l.click();return}
    if(k.startsWith('arrow')){const a=[...document.querySelectorAll('#sheet .hit,#sheet .btn,#sheet .fc')],i=a.indexOf(document.activeElement),d=k==='arrowdown'||k==='arrowright'?1:-1;if(a.length)a[i<0?(d>0?0:a.length-1):(i+d+a.length)%a.length].focus();e.preventDefault()}
    if((k==='enter'||k===' ')&&document.activeElement?.tagName==='g'){document.activeElement.dispatchEvent(new MouseEvent('click',{bubbles:true}));e.preventDefault()}
    if(k==='tab'){const a=[...document.querySelectorAll('#sheet button:not(:disabled),#sheet g.hit')],i=a.indexOf(document.activeElement);if(a.length&&(e.shiftKey?i<=0:i===a.length-1)){a[e.shiftKey?a.length-1:0].focus();e.preventDefault()}}
    return}
  if(w){if(e.shiftKey&&w.page)doSend(w.page.id);else tapWorker(w.id);return}
  if(/^[1-4]$/.test(k)){const s=g.slips[+k-1];if(s){snd.play('open');openSheet({type:'give',id:s.id,marks:[]});coach()}}});
addEventListener('pointerdown',()=>snd.wake(),true);

// ---------- what the rules report ----------
function flush(){for(const e of g.events.splice(0)){const W=e.w&&WORKERS[e.w];
  if(e.type==='slip')snd.play('slip');
  if(e.type==='done'){snd.play('done');const p=G.findPage(g,e.pid);p&&setSay(e.w,p.note,3)}
  if(e.type==='checked'){snd.play('done');setSay(e.w,e.found?'Found something!':'Looks fine to me.',3)}
  if(e.type==='chute')snd.play('send');
  if(e.type==='tell'){snd.play('tell');setSay(e.w,e.kind==='shake'?'I c-c-can do more!':W.tell||'…',2.800);coach(e)}
  if(e.type==='happy'){snd.play('happy',e.up);tell({html:`<b>${esc(e.client)}</b> ${pick(HAPPY)} <span class="plus">+$${e.pay}${e.tip?' with a tip':''}</span>`});bump('#cashBar','flash')}
  if(e.type==='angry'){snd.play('angry');bump('#trustBox','shake');tell({bad:true,html:`<b>${esc(e.client)}</b> ${pick(ANGRY.any[e.cls])} <span class="why">${esc(e.why)}</span> <span class="minus">−${e.hurt} trust</span>`})}
  if(e.type==='walk'){snd.play('walk');tell({bad:true,html:`<b>${esc(e.client)}</b> ${pick(WALKED)}`})}
  if(e.type==='page2')tell({html:'Page one is done. <b>Page two</b> is waiting, and it will be copied from page one.'});
  if(e.type==='evening'){closeSheet();snd.play('night');evening();coach()}
  if(e.type==='over'){closeSheet();over();coach()}}}

// ---------- first-time hints, one line at a time, each shown once ----------
function coach(ev){const c=$('#coach');let t='',at=null;if(!g||g.phase!=='day'||!live()){c.hidden=true;document.body.classList.remove('coached');return}
  const w=g.workers.find(w=>w.state==='ready'),tut=g.first&&g.day===0&&(g.stats.sent<2);
  const once=(k,txt,el)=>{if(!S.seen[k]&&!t){t=txt;at=el;coachKey=k}};
  if(tut){const s0=g.stats.sent===0;
    if(sheet?.type==='give'){const free=g.workers.filter(x=>x.state==='idle');t=s0?'Tap a worker to give it the job.':free.length>1?'This one\'s easy. Pick either of them.':free.length?`${WORKERS[free[0].id].name} is free. Give it this one.`:'Both are busy. One will be free soon.'}
    else if(sheet?.type==='read'){const p=G.findPage(g,sheet.pid);t=p&&p.slips.length?'Compare the two sides. Tap whatever\'s wrong.':p&&p.found.length?'Good eye. Now send it.':'Does everything match? Then send it.'}
    else if(w)t=s0?`${WORKERS[w.id].name} is finished. Open it and check.`:'Reading takes time. If you trust it, just press Send.';
    else if(g.workers.some(x=>x.state==='work'))t=s0?'It\'s working on it…':'';
    else if(g.slips.length)t=s0?'You run this office. A client is waiting: tap the slip.':'Next client.'}
  else if(!sheet){coachKey=null;const tl=g.workers.find(w=>w.tell&&w.tell!=='fret');
    if(tl)once('nudge',`${WORKERS[tl.id].name} is losing the thread. Tap it!`);
    const sly=w&&!tl&&g.workers.find(x=>x.state==='ready'&&usual(x)),sure=w&&!tl&&g.workers.find(x=>x.state==='ready'&&x.page.slip.hearts<2&&known(x).length>3&&known(x).every(b=>b.cls==='ok'));
    if(sly)once('sly',`${WORKERS[sly.id].name} keeps ${({numbers:'miscounting',missing:'leaving things out',extra:'making things up',mixup:'mixing things up',ps:'skipping the P.S.'})[usual(sly)].replace(/\.$/,'')}. Open its page and look there first.`);
    if(sure)once('sure',`${WORKERS[sure.id].name} hasn't slipped yet. Trust it with an easy one: press Send.`);
    if(g.clock>G.T.dayLen-16&&(w||g.slips.length))once('close','Nearly closing! Pages still here at dawn earn nothing.');
    if(w&&G.isHot(w.page)&&g.stats.sent>3)once('hot','See the steam? A page sent while it\'s hot earns a tip.');
    if(g.day===0&&w&&g.stats.wrong>0)once('wrong','Clients check everything. Mistakes cost trust.');
    if(g.slips.some(s=>s.hearts>1)&&g.stats.sent>3)once('hearts','More hearts: a mistake there hurts more.')}
  else if(sheet.type==='give'&&g.day>0&&!S.seen.pen){t='Know a weak spot? Underline that line first.'}
  else if(sheet.type==='read'&&G.canCheck(g)&&!S.seen.pass&&g.workers.some(w=>w.state==='idle'&&w.id!==sheet.maker))once('passTip','New: free workers can check pages. They miss their own usual mistake.');
  c.hidden=!t;if(c.textContent!==t)c.textContent=t;c.className=sheet?'up':'';document.body.classList.toggle('coached',!!t&&!!sheet);if(t&&coachKey){const k=coachKey;clearTimeout(coachT);coachT=setTimeout(()=>{S.seen[k]=true;if(coachKey===k)coachKey=null;coach()},5200)}}
let coachKey=null,coachT=0;

// ---------- full screens ----------
const screen=(cls,html)=>{const s=$('#screen');s.hidden=false;s.className=cls;s.innerHTML=html;s.scrollTop=0;const f=s.querySelector('.focus');f&&f.focus({preventScroll:true})};
const hideScreen=()=>{$('#screen').hidden=true;$('#screen').innerHTML=''};
const live=()=>g&&g.phase==='day'&&!paused&&$('#screen').hidden;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const starRow=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=n?'on':''}"><path d="M12 2l3 7 7 .6-5.300 4.700L18.400 22 12 17.800 5.600 22l1.700-7.700L2 9.600 9 9z"/></svg>`).join('')}</span>`;
function home(){paused=false;$('#app').hidden=true;closeSheet();const open=o=>!OFFICES[o].need||S.wins>=OFFICES[o].need,d=S.daily.date===today()?S.daily:null;
  screen('home',`<div class="card"><div class="crew" aria-hidden="true">${['tock','zip','baron','moss','twice'].map(i=>`<span data-mood="${i==='zip'?'happy':i==='moss'?'side':'open'}">${bot(i)}</span>`).join('')}</div><h1>Run the Agents</h1><p class="lead">They're fast, eager and sometimes confidently wrong. You're in charge.</p>
  <div class="col">${S.run?`<button class="btn main focus" data-a="resume">Carry on, night ${S.run.day+1}</button><button class="btn" data-a="new">New run</button>`:`<button class="btn main focus" data-a="new">${S.runs?'New run':'Start'}</button>`}${S.runs||S.run?`<button class="btn" data-a="daily">Today's office${d?` <small>${d.score}</small>`:''}</button>`:''}</div>
  ${S.runs?`<div class="offices">${Object.entries(OFFICES).map(([k,o])=>`<button class="off ${open(k)?'':'shut'}" data-o="${k}" ${open(k)?'':'disabled'}><b>${o.name}</b>${open(k)?`<small>${o.line}</small>${starRow(S.best[k]?.stars||0)}`:`<small>Win ${o.need} ${o.need===1?'run':'runs'} to open</small>`}</button>`).join('')}</div>`:''}
  <button class="link" data-a="set">Sound and speed</button></div>`)}
function begin(o){snd.wake();hideScreen();$('#app').hidden=false;const first=!S.runs&&!o.daily;g=G.newRun({pacing:S.pacing,first,...o});startNight()}
function startNight(){slipEls.clear();$('#tray').innerHTML='';news=[];cur=null;newsT=0;$('#news').className='';shown={};buildRing();paintRing(0);paintTray();paintBar();
  if(g.updated)tell({bad:false,html:`<b>${WORKERS[g.updated].name}</b> was updated last night. New blind spot. Watch it.`}),setSay(g.updated,'I feel different.',4);
  mornings();keep();coach()}
function mornings(){let m=$('#mornings');if(m)m.remove();if(!g.mornings.length)return;m=el('div','');m.id='mornings';$('#stage').append(m);paintMornings()}
function paintMornings(){const m=$('#mornings');if(!m)return;const h=g.mornings.map(p=>`<button data-p="${p.id}">${kindIcon(p.slip.kind)} Night shift page ${hearts(p.slip.hearts)}</button>`).join('');if(m.dataset.h!==h){m.dataset.h=h;m.innerHTML=h}if(!g.mornings.length)m.remove()}
$('#stage').addEventListener('click',e=>{const b=e.target.closest('#mornings button');if(b&&live())openPage(+b.dataset.p)});

const say=x=>x.w?WORKERS[x.w].name:'The night shift';
const wrongs=l=>l.length?`<ul class="wrongs">${l.map(x=>`<li>${mark(x.cls)}<span>${esc(x.why)}</span><em>${x.read?'you read it':x.checked?'a worker checked it':'sent unread'}</em></li>`).join('')}</ul>`:'';
const report=(w,l)=>`<div style="--tint:${TINT[w.id]}"><span class="face" data-mood="open">${bot(w.id)}</span><b>${WORKERS[w.id].name}</b><span class="rec">${strip(known(w).filter(b=>b.day===g.day).slice(-6))}</span>${verdict(w)}${wrongs(l.filter(x=>x.w===w.id))}</div>`;
function evening(){keep();const t=g.today,wl=t.wrong.slice(0,4),spend=g.money,next=G.rentOn(g,g.day+1);
  screen('evening',`<div class="card"><h2>${t.missed!=null?'Rent not paid':`Night ${g.day+1} done`}</h2>
  <p class="lead">${t.missed!=null?`You were $${t.missed} short of $${t.rent}. <b>Miss it once more and you're out.</b>`:`Rent paid: $${t.rent}. You keep <b>$${spend}</b>.`}</p>
  <div class="nums"><span><b>${t.right}</b> good pages</span><span class="${t.wrong.length?'badn':''}"><b>${t.wrong.length}</b> went out wrong</span>${t.walked?`<span class="badn"><b>${t.walked}</b> gave up waiting</span>`:''}${t.unsent?`<span><b>${t.unsent}</b> never sent</span>`:''}<span><b>${Math.round(g.trust)}</b> trust</span></div>
  <div class="crewed">${g.workers.map(w=>report(w,wl)).join('')}${wl.some(x=>!G.worker(g,x.w))?`<div class="shift"><b>The night shift</b>${wrongs(wl.filter(x=>!G.worker(g,x.w)))}</div>`:''}</div>
  ${g.joining?`<div class="join"><span data-mood="happy">${bot(g.joining)}</span><p><b>${WORKERS[g.joining].name}</b> joins tomorrow.</p></div>`:''}
  <h3>Spend it? <small>Tomorrow's rent is $${next+g.workers.reduce((a,w)=>a+w.wage,0)}.</small></h3><div class="shop">${g.offers.map(o=>`<button class="tool" data-t="${o}" ${g.money<TOOLS[o].cost?'disabled':''}><b>${TOOLS[o].name}</b><span class="x">${TOOLS[o].x.replace('#',WORKERS[G.worst(g).id].name)}</span><span class="y">${TOOLS[o].y}</span><i>$${TOOLS[o].cost}${g.money<TOOLS[o].cost?` <small>$${TOOLS[o].cost-g.money} short</small>`:''}</i></button>`).join('')}${g.hire?`<button class="tool hirer" data-a="hire" ${g.money<g.hire.cost?'disabled':''}><span class="hb">${bot(g.hire.id)}</span><b>Hire ${WORKERS[g.hire.id].name}</b><span class="x">One more pair of hands.</span><span class="y">Rent goes up $${g.hire.wage} a night. You don't know it yet.</span><i>$${g.hire.cost}${g.money<g.hire.cost?` <small>$${g.hire.cost-g.money} short</small>`:''}</i></button>`:''}</div>
  ${g.tools.length?`<p class="own">You have: ${g.tools.map(t=>TOOLS[t].name).join(', ')}</p>`:''}
  ${G.has(g,'motto')?`<div class="motto"><h3>Tomorrow's motto</h3>${CLASSES.map(c=>`<button data-m="${c}" class="${g.motto===c?'on':''}">${mark(c)} ${({numbers:'Mind the numbers',missing:'Leave nothing out',extra:'Make nothing up',mixup:'Don\'t mix things up',ps:'Read the P.S.'})[c]}</button>`).join('')}</div>`:''}
  <button class="btn main focus" data-a="next">Night ${g.day+2}</button></div>`)}
function over(){const st=g.stats,won=g.over==='won',unread=st.sent?Math.round(st.blind/st.sent*100):0;S.runs++;if(won){S.wins++;const b=S.best[g.office]||{stars:0,score:0};S.best[g.office]={stars:Math.max(b.stars,g.stars),score:Math.max(b.score,g.score)}}
  if(g.daily&&S.daily.date!==g.daily)S.daily={date:g.daily,score:g.score,stars:g.stars,night:g.day+1,won};else if(g.daily&&g.score>S.daily.score)Object.assign(S.daily,{score:g.score,stars:g.stars,night:g.day+1,won});
  S.run=null;store();snd.play(won?'won':'lost');
  const why=won?(g.trust>=85?'Clients would trust you with their children. One tried.':g.trust>=60?'The lights are on and the clients are coming back.':'You made it. Some clients still cross the road when they see you.'):g.over==='trust'?`Nobody trusts the office any more. ${st.wrong} wrong ${st.wrong===1?'page':'pages'} reached clients${st.blindWrong?`, and you hadn't read ${st.blindWrong===st.wrong?(st.wrong===1?'it':'any of them'):st.blindWrong+' of them'}`:''}.`:`You couldn't pay the rent twice. ${unread<35?`You read ${100-unread}% of the pages yourself, and too few left the building.`:'Too few pages left the building.'}`;
  const tip=won?'':g.over==='trust'?(unread>60?'Next time, read the ones with the most hearts, and anything from a worker you\'ve caught before.':'Next time, look hardest at each worker\'s usual mistake.'):(unread<50?'Next time, trust somebody. Send easy pages from good workers unread, while they\'re hot.':'Next time, keep everyone busy. An idle worker earns nothing.');
  const who=g.workers.map(w=>({w,n:tally(w)})),wall=who.map(({w})=>`<div class="rev" style="--tint:${TINT[w.id]}"><span data-mood="open">${bot(w.id)}</span><b>${WORKERS[w.id].name}</b><small>Blind spot: ${({numbers:'numbers',missing:'leaving things out',extra:'making things up',mixup:'mixing things up',ps:'the P.S.'})[w.blind]}</small><small>Best at: ${KINDS[w.best].name.toLowerCase()}s</small></div>`).join('');
  screen('over '+(won?'won':'lost'),`<div class="card"><h2>${won?'You ran the office':g.over==='trust'?'Out of trust':'Out of rent'}</h2>${won?starRow(g.stars):''}<p class="lead">${why}</p>${tip?`<p class="tipline">${tip}</p>`:''}
  <div class="nums"><span><b>${g.score}</b> score</span><span><b>${st.right}</b> right</span><span class="${st.wrong?'badn':''}"><b>${st.wrong}</b> wrong</span><span><b>${st.caught}</b> caught by you</span><span><b>${unread}%</b> sent unread</span></div>
  <h3>What they were really like</h3><div class="revs">${wall}</div>
  <div class="col"><button class="btn main focus" data-a="new">${won?'Another run':'Try again'}</button>${g.daily?'<button class="btn" data-a="share">Copy result</button>':''}<button class="btn" data-a="home">Offices</button></div></div>`)}
function pause(){if(!g||g.phase!=='day'||paused)return;if(drag)drop({pointerId:drag.pid},false);paused=true;closeSheet();$('#coach').hidden=true;keep();snd.rest();settings(true)}
function resume(){paused=false;hideScreen();snd.wake();last=0;coach()}
function settings(inGame){screen('set',`<div class="card small"><h2>${inGame?'Paused':'Sound and speed'}</h2>${inGame?`<button class="btn main focus" data-a="unpause">Back to work</button>`:''}
  <label class="rowl">Volume <input type="range" min="0" max="100" value="${S.muted?0:S.vol*100}" id="vol"></label>
  <h3>Office clock</h3><div class="seg">${[['fit','Fits you'],['calm','Calm'],['steady','Steady'],['brisk','Brisk']].map(([k,n])=>`<button data-p="${k}" class="${(inGame?g.pacing:S.pacing)===k?'on':''}">${n}</button>`).join('')}</div><p class="tip">"Fits you" learns how fast you read and keeps the clock fair.</p>
  ${inGame?`<p class="own">${g.tools.length?'You have: '+g.tools.map(t=>`${TOOLS[t].name}`).join(', '):''}</p><button class="btn" data-a="leave">Save and leave</button>`:`<button class="btn focus" data-a="home">Done</button>`}</div>`)}
$('#screen').addEventListener('input',e=>{if(e.target.id==='vol'){S.vol=e.target.value/100;S.muted=S.vol===0;snd.setSound(S);store()}});
$('#screen').addEventListener('change',e=>{if(e.target.id==='vol'){snd.wake();snd.play('done')}});
$('#screen').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;snd.wake();
  // One run is saved at a time, so starting another asks first.
  if(S.run&&(b.dataset.o||a==='new'||a==='daily')&&!b.dataset.sure){b.dataset.sure=1;b.textContent=`Tap again to drop night ${S.run.day+1}`;snd.play('tap');return}
  if(b.dataset.o)return begin({seed:(Math.random()*4e9)>>>0,office:b.dataset.o});
  if(b.dataset.t){if(G.buy(g,b.dataset.t)){snd.play('buy');const y=$('#screen').scrollTop;evening();$('#screen').scrollTop=y}return}
  if(b.dataset.m){G.setMotto(g,b.dataset.m);snd.play('tap');const y=$('#screen').scrollTop;evening();$('#screen').scrollTop=y;return}
  if(b.dataset.p){S.pacing=b.dataset.p;if(g&&paused){g.pacing=S.pacing;if(G.PACES[S.pacing])g.pace=G.PACES[S.pacing]}store();snd.play('tap');settings(paused);return}
  if(a==='new')begin({seed:(Math.random()*4e9)>>>0,office:g&&g.phase==='over'&&!g.daily?g.office:'round'});
  if(a==='daily'){const d=today(),ks=Object.keys(OFFICES);begin({seed:hash('day'+d),office:ks[hash('o'+d)%ks.length],daily:d})}
  if(a==='resume'){g=S.run;hideScreen();$('#app').hidden=false;if(g.phase==='evening'){startShell();evening()}else{const o=g.updated;g.updated=null;startNight();g.updated=o;paused=true;settings(true)}}
  if(a==='next'){snd.play('give');hideScreen();G.nextDay(g);startNight();last=0}
  if(a==='hire'){if(G.hire(g)){snd.play('buy');const y=$('#screen').scrollTop;evening();$('#screen').scrollTop=y}}
  if(a==='home'){g=g&&g.phase==='over'?null:g;home()}if(a==='set')settings(false);if(a==='unpause')resume();if(a==='leave'){keep();g=null;home()}
  if(a==='share'){const t=`Run the Agents, ${g.daily}\n${OFFICES[g.office].name}: ${g.over==='won'?'★'.repeat(g.stars)+'☆'.repeat(3-g.stars):`out on night ${g.day+1}`}\nScore ${g.score}, ${g.stats.wrong} wrong, ${g.stats.caught} caught\n${location.href.split('?')[0]}`;(navigator.clipboard?.writeText(t)||Promise.reject()).then(()=>b.textContent='Copied').catch(()=>{const x=el('textarea','copybox');x.value=t;b.replaceWith(x);x.select()})}});
const startShell=()=>{shown={};buildRing();paintBar()};
$('#pauseBtn').addEventListener('click',()=>pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(g&&g.phase==='day')pause();keep2()}});
// Another window counts as leaving too. The click that comes back may only press "Back to work".
let away=false,backAt=-1e9,comingBack=false;
addEventListener('blur',()=>{away=!!g&&g.phase!=='over';if(away){pause();keep2()}});
addEventListener('focus',e=>{if(away){away=false;backAt=e.timeStamp}});
addEventListener('pointerdown',e=>{comingBack=away||e.timeStamp-backAt<300;away=false;backAt=-1e9},true);
addEventListener('mousedown',e=>{if(comingBack)e.preventDefault()},true);
addEventListener('click',e=>{if(!comingBack||!e.detail)return;comingBack=false;if(!e.target.closest?.('[data-a=unpause]')){e.stopPropagation();e.preventDefault()}},true);
addEventListener('pagehide',()=>keep2());const keep2=()=>{if(g)keep()};

// ---------- the loop ----------
let last=0;
function tick(dt){G.step(g,dt*(g.pace||.75));flush();if(!g||g.phase!=='day')return;
  if(sheet&&sheet.type==='read'){const p=G.findPage(g,sheet.pid);if(p&&sheet.wait&&p.hold<=0){sheet.wait=false;$('#sheet .word').className='word';$('#sheet .word q').textContent='Anyway. That part is right.'}$('#sheet').classList.toggle('held',!!(p&&p.hold>0))}
  if(sheet&&sheet.type==='give'&&!g.slips.some(s=>s.id===sheet.id))closeSheet();
  paintRing(dt);paintTray();paintBar();paintNews(dt);paintFaces();paintMornings()}
function frame(t){requestAnimationFrame(frame);if(window.RTA?.manual){coach();return}if(last&&t-last<30)return;const dt=last?Math.min(.1,(t-last)/1000):0;last=t;if(!live())return;tick(dt);coach();if(t-lastSave>4000){lastSave=t;keep()}}
requestAnimationFrame(frame);
if(Q.has('test'))window.RTA={G,get g(){return g},set g(v){g=v},S,tick,openPage,doSend,begin,startNight,evening,flush,snd,run(s){for(let i=0;i<s*10&&g&&g.phase==='day';i++)tick(.1)}};
home();
