import {many} from './players.mjs';const n=+process.argv[2]||80;const o=[];
for(const who of ['readall','readall+','risk']){const r=many({who},n);o.push(`${who} ${r.pct}% sent ${r.sent} trust ${r.left} rentloss ${r.rent}`)}
console.log(`TH ${process.env.TH} ${process.env.TW||''}\n   `+o.join('\n   '));
