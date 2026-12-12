import {newRun,offers,treasure,heal,draft,price} from './run.js'
import {rules} from './config.js'
import {improve,targeted} from './cards.js'
import {reachable} from './map.js'
import {battle,play,endTurn} from './combat.js'
import {preset} from './shots.js'
import {render,animatePlay} from './render.js'
import {bind} from './input.js'
import {sound,toggle} from './audio.js'

const params=new URLSearchParams(location.search)
let run=newRun(+(params.get('seed')||Date.now())),runs=1,best=0
preset(run,params.get('shot'))
document.body.classList.toggle('still',params.has('shot'))
function enter(node){
  if(!reachable(run,node))return
  run.path.push(node)
  best=Math.max(best,node.floor)
  run.room=node.type
  if('BEK'.includes(node.type)){
    battle(run)
    if(node.type==='K')sound('boss')
  }else if(node.type==='T'){
    run.loot=treasure(run);run.screen='treasure';sound('draft')
  }else if(node.type==='S'){
    run.offers=offers(run);run.screen='shop'
  }else run.screen='rest'
}
function action(key,i){
  const r=run,b=r.b
  if(r.overlay&&!['close','mute'].includes(key))return
  if(key==='mute')toggle()
  else sound('click')
  r.message=''
  switch(key){
    case 'start':r.start=Date.now();r.screen='map';break
    case 'again':run=newRun(crypto.getRandomValues(new Uint32Array(1))[0]);runs++;break
    case 'node':if(r.screen==='map')enter(r.map[r.path.length][i]);break
    case 'map':case 'deck':case 'draw':case 'discard':case 'help':r.overlay=key;break
    case 'close':r.overlay=null;r.selected=null;break
    case 'card':{
      const c=b.hand[i]
      if(!c)return
      if(!b.toss&&c.cost>b.energy){r.message='Not enough energy';break}
      if(!b.toss&&targeted(c)){r.selected=r.selected===i?null:i;break}
      animatePlay(i);play(r,i);r.selected=null;break
    }
    case 'enemy':
      if(r.selected!=null){
        animatePlay(r.selected);play(r,r.selected,b.foes[i]);r.selected=null
      }else r.message='Choose an attack first'
      break
    case 'end':
      if(r.screen!=='combat'||b.toss)return
      r.selected=null
      document.querySelectorAll('.intent').forEach(el=>el.classList.add('pulse'))
      r.busy=true
      setTimeout(()=>{endTurn(r);r.busy=false;paint()},230)
      return
    case 'draft':draft(r,i);sound('draft');break
    case 'heal':heal(r,rules.heal);r.screen='map';break
    case 'upgrade':case 'remove':r.overlay=key;break
    case 'forge':r.deck[i]=improve(r.deck[i]);r.overlay=null;r.screen='map';sound('draft');break
    case 'sell':r.gold-=rules.remove;r.deck.splice(i,1);r.overlay=null;break
    case 'buy':r.gold-=price(r.offers[i]);r.deck.push(r.offers[i]);r.offers[i]=null;sound('draft');break
    case 'leave':r.screen='map';break
  }
  paint()
}
function paint(){render(run,runs,best)}
bind(()=>run,action)
paint()
