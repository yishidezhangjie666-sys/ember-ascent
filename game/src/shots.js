import {card} from './cards.js'
import {monster} from './enemies.js'
import {battle} from './combat.js'
import {offers} from './run.js'
export function preset(r,shot){
  if(!['cover','map','end'].includes(shot)){r.screen='title';return}
  r.path=r.map.slice(0,4).map((row,i)=>row[[0,1,1,1][i]])
  r.hp=62;r.gold=128;r.relics=[0,2,3]
  r.deck.push(...[3,4,5,10,12].map(card))
  if(shot==='map')return
  r.room='B'
  battle(r,[monster(0,1.5),monster(1,1.4)])
  const b=r.b
  b.draw.push(...b.hand)
  b.hand=[2,3,4,6,5].map(id=>b.draw.splice(b.draw.findIndex(c=>c.id===id),1)[0])
  b.discard=b.draw.splice(0,4)
  b.turn=3;b.energy=3;b.block=8
  Object.assign(b.foes[0],{hp:41,burn:5})
  Object.assign(b.foes[1],{hp:28,block:6})
  if(shot==='end'){r.screen='draft';r.offers=offers(r);r.reward=24}
}
