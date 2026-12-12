import {shuffle} from './random.js'
const beasts=[
 ['Horned Husk',38,['a10','a9','a12']],
 ['Vault Eye',25,['d8','w2','a11']],
 ['Iron Idol',40,['d10','s3','a12','a11']],
 ['Shard Moth',22,['a3x3','a2x3','s1']],
 ['Bell Tyrant',42,['s2','a21','d6']],
 ['Vesper Hex',29,['w2','a8','a9']],
 ['Crown of Ash',200,['a14','w2','a6x3','s2','a24']]
]
export function monster(id,scale=1,elite=false){
  const [name,hp,pattern]=beasts[id],max=Math.round(hp*scale)
  return {id,name:(elite?'Dire ':'')+name,hp:max,max,pattern,step:0,block:0,burn:0,weak:0,vuln:0,strength:elite?2:0}
}
export function encounter(r){
  if(r.room==='K')return [monster(6)]
  const elite=r.room==='E',f=r.path.length
  const ids=shuffle(r.rng,[0,1,2,3,4,5])
  if(f===1)return [monster(ids[0],1.22)]
  if(f>=5&&ids[0]===3&&!elite)return [3,5,3].map(id=>monster(id,.9))
  return ids.slice(0,2).map(id=>monster(id,(.84+f*.083)*(elite?1.18:1),elite))
}
export function intent(e){
  const code=e.pattern[e.step%e.pattern.length],kind=code[0]
  let [value,hits=1]=code.slice(1).split('x').map(Number)
  if(kind==='a')value=Math.floor((value+e.strength)*(e.weak ? .65 : 1))
  return {kind,value,hits}
}
