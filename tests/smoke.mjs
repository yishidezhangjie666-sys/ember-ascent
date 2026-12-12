import assert from 'node:assert/strict'
import {newRun,draft} from '../game/src/run.js'
import {reachable} from '../game/src/map.js'
import {card} from '../game/src/cards.js'
import {battle,play,endTurn} from '../game/src/combat.js'
import {monster,intent} from '../game/src/enemies.js'

for(let seed=1;seed<=100;seed++){
  const r=newRun(seed)
  assert.deepEqual(r.map,newRun(seed).map)
  for(const row of r.map){
    const choices=row.filter(n=>reachable(r,n))
    assert.ok(choices.length)
    r.path.push(choices[seed%choices.length])
  }
  assert.equal(r.path.at(-1).type,'K')
}
const r=newRun(1),e=monster(0)
r.room='B'
battle(r,[e])
const b=r.b
assert.equal(b.energy,3)
assert.equal(b.hand.length,5)
assert.equal(b.draw.length,5)
b.hand[0]=card(0)
play(r,0,e)
assert.equal(e.hp,e.max-7)
assert.equal(b.energy,2)
b.hand[0]=card(1)
play(r,0)
assert.equal(b.block,6)
const before=r.hp,attack=intent(e).value
endTurn(r)
assert.equal(r.hp,before-attack+6)
assert.equal(b.discard.length,5)
assert.equal(b.hand.length,5)
assert.equal(b.energy,3)
assert.equal(b.block,0)
endTurn(r)
assert.equal(b.draw.length,5)
e.hp=29
b.hand=[card(2),card(4)]
play(r,0,e)
assert.equal(e.burn,4)
play(r,0,e)
assert.equal(r.screen,'draft')
draft(r,0)
assert.equal(r.deck.length,11)
assert.equal(r.screen,'map')
r.room='K'
battle(r)
const boss=r.b.foes[0]
boss.hp=1
r.b.hand=[card(0)]
play(r,0,boss)
assert.equal(r.screen,'victory')
const doomed=newRun(4)
battle(doomed,[monster(0)])
doomed.hp=1
endTurn(doomed)
assert.equal(doomed.screen,'defeat')
console.log('PASS')
