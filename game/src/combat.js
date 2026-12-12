import {shuffle} from './random.js'
import {rules} from './config.js'
import {encounter,intent} from './enemies.js'
import {clearFight,heal} from './run.js'
import {targeted} from './cards.js'

export function battle(r,foes=encounter(r)){
  r.screen='combat'
  const b=r.b={foes,turn:0,hand:[],draw:shuffle(r.rng,r.deck),discard:[],spent:[],
    weak:0,armor:0,kindle:0,strength:+r.relics.includes(3),toss:0}
  if(r.relics.includes(6))foes.forEach(e=>e.burn=5)
  foes.forEach((e,i)=>e.slot=i)
  beginTurn(r)
}
function beginTurn(r){
  const b=r.b
  b.turn++
  b.energy=rules.energy+Number(b.turn===1&&r.relics.includes(0))
  b.block=b.armor+(b.turn===1&&r.relics.includes(2)?10:0)
  b.foes.forEach(e=>e.burn+=b.kindle)
  draw(r,5+Number(r.relics.includes(5)))
}
function draw(r,n){
  const b=r.b
  while(n-- && b.hand.length<10){
    if(!b.draw.length)b.draw=shuffle(r.rng,b.discard.splice(0))
    if(!b.draw.length)break
    b.hand.push(b.draw.pop())
  }
}
export function attackDamage(b,c,foe){
  const raw=c.hit+b.strength+(c.bash?b.block:0)
  return Math.floor(raw*(b.weak ? .65 : 1)*(foe.vuln ? 1.5 : 1))
}
function harm(r,e,n,pierce=false){
  const blocked=pierce?0:Math.min(e.block,n)
  e.block-=blocked
  const damage=Math.min(e.hp,n-blocked)
  e.hp-=damage
  r.damage+=damage
  r.events.push([e.slot,damage?'−'+damage:'Blocked',damage?'hit':'block'])
  if(e.hp<=0)r.events.push([e.slot,'Slain','death'])
  else if(e.id===6&&!e.phase&&e.hp<=e.max/2){
    e.phase=2
    e.pattern=['s3','a8x3','a15','a29']
    e.step=0
    r.events.push([e.slot,'Phase II','boss'])
  }
}
function checkWin(r){
  r.b.foes=r.b.foes.filter(e=>e.hp>0)
  if(!r.b.foes.length){clearFight(r);return true}
}
export function play(r,i,e){
  const b=r.b,c=b.hand[i]
  if(r.screen!=='combat'||!c)return
  if(b.toss){b.discard.push(...b.hand.splice(i,1));b.toss--;return}
  if(c.cost>b.energy||targeted(c)&&!b.foes.includes(e))return
  b.hand.splice(i,1)
  b.energy-=c.cost
  if(c.guard){b.block+=c.guard;r.events.push(['hero','+'+c.guard,'block'])}
  for(const key of ['strength','armor','kindle','energy'])b[key]+=c[key]||0
  for(const foe of c.all?b.foes:e?[e]:[]){
    for(let k=0;c.hit&&k<(c.hits||1)&&foe.hp;k++){
      harm(r,foe,attackDamage(b,c,foe))
    }
    if(c.detonate&&foe.burn&&foe.hp){harm(r,foe,foe.burn*3,true);foe.burn=0}
    for(const key of ['weak','burn','vuln'])foe[key]+=c[key]||0
  }
  if(c.heal)heal(r,c.heal)
  draw(r,c.draw||0)
  b.toss=Math.min(c.toss||0,b.hand.length)
  ;(c.exhaust||c.type==='Power'?b.spent:b.discard).push(c)
  checkWin(r)
}
export function endTurn(r){
  const b=r.b
  if(r.screen!=='combat'||b.toss)return
  b.discard.push(...b.hand.splice(0))
  if(b.weak)b.weak--
  for(const e of b.foes){
    e.block=0
    if(e.burn){harm(r,e,e.burn,true);e.burn--}
    if(!e.hp)continue
    const {kind,value,hits}=intent(e)
    if(kind==='a')for(let i=0;i<hits;i++){
      const absorb=Math.min(b.block,value)
      b.block-=absorb
      r.hp=Math.max(0,r.hp-value+absorb)
      if(absorb)r.events.push(['hero','◆ '+absorb,'block'])
      if(value>absorb)r.events.push(['hero','−'+(value-absorb),'hit'])
      if(!r.hp){r.screen='defeat';r.cause=e.name;r.elapsed=Date.now()-r.start;return}
    }
    if(kind==='d')e.block=value
    if(kind==='s')e.strength+=value
    if(kind==='w')b.weak+=value
    if(e.weak)e.weak--
    if(e.vuln)e.vuln--
    e.step++
  }
  if(!checkWin(r))beginTurn(r)
}
