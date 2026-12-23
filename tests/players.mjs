// Judgement has to win. Each scripted player plays many runs; four processes at a time so the PC stays usable.
import {fork} from 'node:child_process';import {fileURLToPath} from 'node:url';import fs from 'node:fs';import {many} from '../tools/players.mjs';
const N=+process.env.N||120,LIMIT={risk:[65,100],readall:[0,25],'readall+':[0,27],blind:[0,3],'blind+':[0,15],random:[0,10]};
if(process.send){process.on('message',o=>{process.send({o,r:many(o,N,5000)})})}
else{const jobs=[];for(const hands of ['quick','normal','slow'])for(const who in LIMIT)jobs.push({office:'round',hands,who});for(const office of ['harbour','theatre','updates','crowd'])for(const who of ['readall','blind','random','risk'])jobs.push({office,hands:'normal',who});
  const out=[],t0=Date.now(),me=fileURLToPath(import.meta.url),total=jobs.length;let bad=0;
  await new Promise(done=>{for(let i=0;i<4;i++){const c=fork(me);const next=()=>{const j=jobs.shift();j?c.send(j):c.disconnect()};c.on('message',m=>{out.push(m);next();if(out.length===total)done()});next()}});
  const NAME={risk:'reads by risk',readall:'reads everything','readall+':'reads everything, assigns well',blind:'reads nothing','blind+':'reads nothing, assigns well',random:'reads at random'},rows=[];
  out.sort((a,b)=>(a.o.office+a.o.hands+a.o.who).localeCompare(b.o.office+b.o.hands+b.o.who));
  for(const {o,r} of out){const [a,b]=LIMIT[o.who],ok=r.pct>=a&&r.pct<=b&&!r.stuck;if(!ok)bad++;rows.push(`| ${o.office} | ${o.hands} | ${NAME[o.who]} | ${r.pct}% | ${Math.round(r.trust/N*100)}% | ${Math.round(r.rent/N*100)}% | ${r.days} | ${r.score} |${ok?'':' **out of range**'}`)}
  const text=`# Scripted players\n\n${N} runs each, clock set to "Fits you". Quick, normal and slow readers take 5, 7.5 and 10.5 seconds a page and miss 3%, 8% and 20% of visible mistakes. They learn about workers only from the notebook.\n\n| Office | Hands | Player | Wins | Out of trust | Out of rent | Nights | Score |\n|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
  console.log(text);fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/players.md',text);console.log(`players: ${total} groups, ${bad} out of range, ${((Date.now()-t0)/1000).toFixed(0)} s`);process.exit(bad?1:0)}
