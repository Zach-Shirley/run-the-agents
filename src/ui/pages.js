// Draws a request and a finished page. Anything that can be tapped carries data-t.
import {item,portrait,kindIcon,COL,hearts} from './art.js';
import {NUM} from '../rules/content.js';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const hit=(t,label,inner,svg)=>svg?`<g class="hit" data-t="w:${t}" tabindex="0" role="button" aria-label="${esc(label)}">${inner}</g>`:`<button class="hit row" data-t="w:${t}">${inner}</button>`;
const H=h=>h>12?h-12:h;
export function note(slip,{marks=[],tap='u'}={}){return `<div class="lines">`+slip.job.lines.map(l=>`<button class="line hit ${marks.includes(l.id)?'under':''}" data-t="n:${l.id}" ${tap==='u'?`aria-pressed="${marks.includes(l.id)}"`:''}><span>${esc(l.text)}</span></button>`).join('')+`</div>`}
const D={
  picture:p=>portrait(p,hit),
  crate(p){return `<div class="crate ${p.items.length>4?'full':''}"><div class="box">${p.items.map(i=>hit(i.part,`${i.n} ${i.id}`,`<span class="heap">${item(i.id,38).repeat(i.n)}</span>`)).join('')||'<em>Empty</em>'}</div><div class="labels">${hit('addr','address',`<span class="addr">${p.num} ${esc(p.street)}</span>`)}${hit('sign','sign',p.fragile?'<span class="frag">Fragile</span>':'<span class="nofrag">no sign</span>')}</div></div>`},
  bill(p){return `<div class="bill">${p.rows.map(r=>hit(r.part,'row',`<span class="q">${r.n} ×</span>${item(r.id,30)}<span class="u">$${r.price}</span><b>$${r.n*r.price}</b>`)).join('')}${p.fee?hit('x','fee',`<span class="fee">${esc(p.fee.name)}</span><b>$${p.fee.cost}</b>`):''}${p.off?`<div class="row off"><span class="fee">Discount</span><b>−$${p.off}</b></div>`:''}${hit('total','total',`<span class="fee">Total</span><b>$${p.total}</b>`).replace('hit row','hit row total')}</div>`},
  plan(p){const a=Math.min(...p.ev.map(e=>e.from)),z=Math.max(...p.ev.map(e=>e.to));return `<div class="plan"><div class="day" style="--n:${z-a}">${p.ev.map((e,i)=>`<button class="hit ev c${i%4}" data-t="w:${e.part}" style="grid-row:${e.from-a+1}/${e.to-a+1}"><b>${esc(e.name)}</b><span>${H(e.from)} to ${H(e.to)}</span></button>`).join('')}</div>${hit('wear','wear',`<span class="fee">Wear</span><b>${esc(p.wear)}</b>`)}</div>`},
  facts(p){return `<div class="facts"><h4>${esc(p.beast)}</h4>${p.rows.map(r=>hit(r.part,'fact',r.k==='num'?`<span class="fee">${r.label}</span><b>${r.v}</b>`:`<span class="two"><span class="fee">${r.la}</span><b>${sw(r.a)}${esc(r.a)}</b></span><span class="two"><span class="fee">${r.lb}</span><b>${sw(r.b)}${esc(r.b)}</b></span>`)).join('')}${p.made?hit('x','fact',`<b class="say">${esc(p.made)}</b>`):''}${p.hush?hit('hush','fact',`<b class="say">${esc(p.hush)}</b>`):''}</div>`},
  seating(p){const n=p.seats.length;return `<div class="table"><i class="top"></i>${p.seats.map((s,i)=>{const a=-Math.PI/2+i*2*Math.PI/n;return `<button class="hit seat ${s?'':'none'}" data-t="w:s${i}" style="left:${50+Math.cos(a)*36}%;top:${50+Math.sin(a)*37}%">${i===0?'<svg class="crown" viewBox="0 0 24 16"><path d="M2 14L1 3l6 4 5-6 5 6 6-4-1 11z" fill="#f2b93c"/></svg>':''}${s?esc(s):'empty'}</button>`}).join('')}</div>`}};
const sw=c=>COL[c]?`<i class="sw" style="background:${COL[c]}"></i>`:'';
export const draw=(kind,page)=>D[kind](page);
export const title=s=>`<span class="kd">${kindIcon(s.kind)}</span><span class="tt"><b>${esc(s.client)}</b><small>${esc(s.job.title)}${s.chain?` · page ${s.chain.page+1} of 2`:''}</small></span>${hearts(s.hearts)}<span class="pay">$${s.pay}</span>`;
export {esc};
