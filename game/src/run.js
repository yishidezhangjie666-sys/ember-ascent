import {rules} from './config.js'
import {seeded,shuffle} from './random.js'
import {tower} from './map.js'
import {starter,card,pool} from './cards.js'
export const relics=[
 ['Sunstone','Gain 1 energy on the opening turn.'],
 ['Red Chalice','Gain 15 maximum HP and heal 15.'],
 ['Iron Moon','Begin each fight with 10 Block.'],
 ['Wolf Fang','Begin each fight with 1 Strength.'],
 ['Ash Bell','Heal 5 HP after each fight.'],
 ['Glass Star','Draw an extra card each turn.'],
 ['Gilt Thorn','Apply 5 Burn to every foe at battle start.']
]
export function newRun(seed){
  const rng=seeded(seed)
  return {seed,rng,map:tower(rng),path:[],deck:starter(),hp:rules.hp,max:rules.hp,gold:rules.gold,
    relics:[],screen:'map',damage:0,drafted:0,start:Date.now(),events:[]}
}
export function heal(r,n){r.hp=Math.min(r.max,r.hp+n)}
export function treasure(r){
  const id=shuffle(r.rng,relics.map((_,i)=>i).filter(i=>!r.relics.includes(i)))[0]
  if(id===undefined){r.gold+=50;return}
  if(id===1){r.max+=15;heal(r,15)}
  r.relics.push(id)
  return id
}
export function offers(r,elite=false){
  const ids=shuffle(r.rng,pool)
  if(elite) ids.sort((a,b)=>Number(card(b).rarity==='Rare')-Number(card(a).rarity==='Rare'))
  return ids.slice(0,3).map(card)
}
export function draft(r,i){
  if(r.offers[i]){r.deck.push(r.offers[i]);r.drafted++}
  r.screen='map'
}
export function clearFight(r){
  if(r.room==='K'){r.screen='victory';r.elapsed=Date.now()-r.start;return}
  if(r.relics.includes(4))heal(r,5)
  const elite=r.room==='E'
  r.reward=elite?rules.elite:rules.bounty
  r.gold+=r.reward
  r.loot=elite?treasure(r):undefined
  r.offers=offers(r,elite)
  r.screen='draft'
}
export function price(c){return {Common:35,Uncommon:48,Rare:65}[c.rarity]}
