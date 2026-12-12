// A simple policy plays real runs without changing the deck, encounters or RNG.
import {newRun,draft,heal,offers,treasure} from '../game/src/run.js'
import {reachable} from '../game/src/map.js'
import {battle,play,endTurn} from '../game/src/combat.js'
import {intent} from '../game/src/enemies.js'
import {improve,targeted} from '../game/src/cards.js'
import {rules} from '../game/src/config.js'
import assert from 'node:assert/strict'
const preference=[19,13,5,12,20,3,14,15,22,8,6,16,7,4,17,2,21,11,10,18,23,9]
function favorite(cards){
  return cards.slice().sort((a,b)=>preference.indexOf(a.id)-preference.indexOf(b.id))[0]
}
function fight(r){
  battle(r)
  const b=r.b
  while(r.screen==='combat'){
    assert.ok(b.turn<100)
    for(let i=0;i<30&&r.screen==='combat';i++){
      if(b.toss){play(r,0);continue}
      const enemy=b.foes.slice().sort((a,b)=>a.hp-b.hp)[0]
      const incoming=b.foes.reduce((sum,e)=>{
        const m=intent(e)
        return sum+(m.kind==='a'?m.hits*m.value:0)
      },0)
      function score(c){
        return (c.type==='Power'||c.energy?40:0)+(c.burn||0)*1.7+
          (c.hit||0)*(c.hits||1)*(c.all?b.foes.length:1)+
          (c.detonate?enemy.burn*3:0)+(c.bash?b.block:0)+
          Math.max(0,Math.min(incoming-b.block,c.guard||0))*1.6+(c.heal||0)
      }
      const c=b.hand.filter(c=>c.cost<=b.energy).sort((a,b)=>score(b)-score(a))[0]
      if(!c)break
      play(r,b.hand.indexOf(c),targeted(c)?enemy:undefined)
    }
    if(r.screen==='combat')endTurn(r)
    r.events=[]
  }
  if(r.screen==='draft')draft(r,r.offers.indexOf(favorite(r.offers)))
  return b.turn
}
let wins=0,total=0
const deaths={}
for(let seed=1;seed<=300;seed++){
  const r=newRun(seed)
  let turns=0
  for(const row of r.map){
    const order=r.hp<60?'RTSB EK':'TSRBEK'
    const node=row.filter(n=>reachable(r,n)).sort((a,b)=>order.indexOf(a.type)-order.indexOf(b.type))[0]
    r.path.push(node)
    r.room=node.type
    if(node.type==='T')treasure(r)
    if(node.type==='R'){
      if(r.hp<65)heal(r,rules.heal)
      else {const i=r.deck.findIndex(c=>c.id===2&&!c.plus);if(i>=0)r.deck[i]=improve(r.deck[i])}
    }
    if(node.type==='S'){
      const c=favorite(offers(r))
      if(r.gold>=65){r.deck.push(c);r.gold-=65}
    }
    if('BEK'.includes(node.type))turns+=fight(r)
    if(r.screen==='defeat'){deaths[node.floor]=(deaths[node.floor]||0)+1;break}
  }
  if(r.screen==='victory'){wins++;total+=turns}
}
console.log({wins,averageWinningTurns:total/wins,deaths})
assert.ok(wins>0&&wins<300)
