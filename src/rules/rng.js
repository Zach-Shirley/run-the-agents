// All chance in the game comes from here, so a seed replays exactly. The state is one number and saves with the game.
export function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
export function rng(box){ // box = {s:number}, advanced in place
  const next=()=>{box.s=(box.s+0x6D2B79F5)>>>0;let t=box.s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
  const r={next,
    int:(a,b)=>a+Math.floor(next()*(b-a+1)),
    chance:p=>next()<p,
    pick:a=>a[Math.floor(next()*a.length)],
    shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
    some:(a,n)=>r.shuffle(a).slice(0,n)};
  return r}
