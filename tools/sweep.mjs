// Compare settings: TW='{"tip":0.7}' node tools/sweep.mjs 80 round normal
import {many} from './players.mjs';const n=+process.argv[2]||80,office=process.argv[3]||'round',hands=process.argv[4]||'normal';
console.log([office,hands,process.env.TW||'',...['readall','readall+','risk'].map(who=>{const r=many({who,office:office==='first'?'round':office,first:office==='first',hands},n);return `${who} ${r.pct}% (trust ${r.left}, rent lost ${r.rent})`})].join(' | '));
