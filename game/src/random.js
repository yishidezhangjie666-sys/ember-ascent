export function seeded(seed){
  let n=seed>>>0
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
}
export function shuffle(rng,list){
  const a=list.slice()
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
