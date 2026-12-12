import {paintTower} from './scenery.js'
import {creature,hero,emblem,icon} from './art.js'
import {describe,improve} from './cards.js'
import {attackDamage} from './combat.js'
import {intent} from './enemies.js'
import {relics,price} from './run.js'
import {reachable,rooms} from './map.js'
import {rules} from './config.js'
import {muted,sound} from './audio.js'

const $=s=>document.querySelector(s)
const btn=(act,text,i='',cls='',disabled=false)=>`<button class="${cls}" data-act="${act}" data-i="${i}" ${disabled?'disabled':''}>${text}</button>`
const badge=id=>`<span class="relic" title="${relics[id].join(' — ')}">${emblem(['burst','heart','shield','blade','fire','eye','rain'][id])}</span>`
function hud(r){
  const b=r.screen==='combat'?r.b:null
  return `${b?`<div class="orb" title="Energy remaining">${b.energy}<small>/3</small></div>`:''}
  <div class="health"><span>♥</span> ${r.hp} / ${r.max}<i style="width:${r.hp/r.max*100}%"></i></div>
  ${b?`<div class="block">${icon('d')}${b.block}</div>`:''}
  <div class="coins"><b>◆</b> ${r.gold}</div>
  <div class="relics">${r.relics.map(badge).join('')}</div>
  <div class="spacer"></div>
  ${btn('map',icon('map')+' Floor '+r.path.length+' / 10')}
  ${btn('deck',icon('deck')+' Deck '+r.deck.length)}
  ${btn('help','?')}${btn('mute',muted?'×':icon('sound'))}`
}
function face(c,act,i,extra='',attrs=''){
  return `<button class="card ${c.type} ${c.rarity} ${extra}" data-act="${act}" data-i="${i}" ${attrs}>
    <span class="cost">${c.cost}</span><strong>${c.name}</strong>
    <div class="picture">${emblem(c.art)}</div>
    <span class="type">${c.type}</span><div class="rules">${describe(c)}</div>
    <small>◆ ${c.rarity} ◆</small></button>`
}
function status(e){
  return [['burn','Burn'],['weak','Weak'],['vuln','Exposed'],['strength','Strength'],['armor','Armor'],['kindle','Kindle']].filter(([k])=>e[k]).map(([k,n])=>`<span class="${k}">${n} ${e[k]}</span>`).join('')
}
function foe(e,i,b,selected){
  const c=b.hand[selected]
  let forecast=''
  if(c?.hit){
    const hits=attackDamage(b,c,e)*(c.hits||1)
    const loss=Math.max(0,hits-e.block)+(c.detonate?e.burn*3:0)
    forecast='<div class="forecast">'+(loss>=e.hp?'Lethal':'−'+loss+' HP')+'</div>'
  }
  const {kind,value,hits}=intent(e)
  const label={a:'Attack',d:'Block',s:'Strength',w:'Weak'}[kind]
  return `<button data-act="enemy" data-i="${i}" class="foe f${e.id} ${e.phase?"inferno":""}" id="unit${e.slot}">
    <div class="intent ${kind}">${icon(kind)} ${label} <b>${value}${hits>1?'×'+hits:''}</b></div>
    <div class="figure">${creature(e.id)}${forecast}</div>
    <strong>${e.name}${e.phase?' II':''}</strong>
    <div class="bar"><i style="width:${e.hp/e.max*100}%"></i>${e.hp} / ${e.max}</div>
    <div class="statuses">${e.block?'<span class="block">Block '+e.block+'</span>':''}${status(e)}</div></button>`
}
function combat(r){
  const b=r.b,n=b.hand.length
  $('#stage').innerHTML=`<div class="turn">◆ &nbsp; TURN ${b.turn} &nbsp; ◆</div>
    <div id="unithero"><div class="figure">${hero()}</div><div class="statuses">${status(b)}</div></div>
    <div class="foes ${r.selected!=null?'target':''}">${b.foes.map((e,i)=>foe(e,i,b,r.selected)).join('')}</div>
    <div class="hint">${b.toss?'Pick a card to discard':r.selected!=null?'Choose a target · Esc to cancel':r.message||''}</div>
    ${btn('draw',icon('deck')+'Draw '+b.draw.length,'','pile draw')}
    ${btn('discard',icon('deck')+'Discard '+b.discard.length,'','pile discard')}
    ${btn('end','End Turn <kbd>E</kbd>','','primary end',!!b.toss)}`
  $('#hand').innerHTML=b.hand.map((c,i)=>{
    const x=i-(n-1)/2,d=x* Math.min(181,742/(n-1))
    return face(c,'card',i,(i===r.selected?'selected ':'')+(c.cost>b.energy&&!b.toss?'dim':''),`style="--x:${d}px;--y:${d*d*.00015}px;--r:${d*.019}deg"`)
  }).join('')
}
export function animatePlay(i){
  sound('play')
  const el=$('#hand').children[i].cloneNode(true)
  $('#effects').append(el)
  el.animate([{opacity:1},{opacity:0,translate:'0 -205px',scale:.5}],280).onfinish=()=>el.remove()
}
function effects(r,previous){
  r.events.splice(0).forEach(([slot,msg,type],i)=>{
    sound(type)
    const unit=$('#unit'+slot)
    if(!unit&&!previous[slot])return
    const root=$('main').getBoundingClientRect(),box=unit?.getBoundingClientRect()||previous[slot],s=root.width/1280
    const el=document.createElement('b')
    el.textContent=msg;el.className='pop '+type
    el.style.left=(box.x-root.x+box.width/2)/s-25+i*13+'px'
    el.style.top=(box.y-root.y)/s+104-i*23+'px'
    $('#effects').append(el)
    setTimeout(()=>el.remove(),910)
    unit?.animate([{filter:type==='block'?'drop-shadow(0 0 26px cyan) brightness(2)':'brightness(3)',translate:'-9px'},{}],320)
    if(+msg.slice(1)>=12)$('main').animate([{translate:'6px 4px'},{translate:'-6px -4px'},{}],180)
  })
}
function map(r,preview=false){
  let lines='',nodes=''
  const xy=n=>[n.type==='K'?395:138+n.lane*257,609-(n.floor-1)*61]
  for(const row of r.map)for(const n of row){
    const [x,y]=xy(n),visited=r.path.includes(n),open=reachable(r,n)
    for(const m of r.map[n.floor]||[]){
      if(m.type!=='K'&&Math.abs(n.lane-m.lane)>1)continue
      const [a,b]=xy(m)
      lines+=`<path d="M${x} ${y}L${a} ${b}" stroke="${visited&&(r.path.includes(m)||reachable(r,m))?'#ffad54':'#635363'}" stroke-width="3"/>`
    }
    nodes+=`<button class="node ${visited?'visited':''} ${open?'open':''} ${r.path.at(-1)===n?'current':''} ${n.type}" style="left:${x}px;top:${y}px" data-act="node" data-i="${n.lane}" ${open&&!preview?'':'disabled'}>${icon(n.type)}${rooms[n.type]}${visited?' ✓':''}</button>`
    if(n.lane===0)nodes+=`<small style="top:${y-10}px">${String(n.floor).padStart(2,'0')}</small>`
  }
  return `<div class="map"><div class="routes"><svg width="790" height="650">${lines}</svg>${nodes}</div>
    <div class="legend"><div class="eyebrow">EMBER ASCENT</div><h2>Tower map</h2>
    <p>${preview?'Route preview':'Choose a glowing room'}</p>
    ${Object.entries(rooms).map(([k,v],i)=>`<div class="${k}">${icon(k)} ${v}<small>${['Gold & draft','Claim a relic','Relic & rare draft','Spend gold','Heal or upgrade','Final battle'][i]}</small></div>`).join('')}
    ${preview?btn('close','Back'):''}</div></div>`
}
const heading=(sub,title)=>`<div class="eyebrow">◆ &nbsp; ${sub} &nbsp; ◆</div><h2>${title}</h2>`
function room(r,runs,best){
  const loot=r.loot!=null?badge(r.loot)+' '+relics[r.loot].join(' · '):''
  switch(r.screen){
    case 'title':return `<div class="title"><div class="eyebrow">◆ &nbsp; A ROGUELIKE DECKBUILDER &nbsp; ◆</div><h1>Ember<br>Ascent</h1><p>Climb the tower. Draft your deck. Burn the boss.</p>${btn('start','Click to begin','','primary')}<footer>Click card → target &nbsp; · &nbsp; 1–9 Cards &nbsp; · &nbsp; E End turn</footer></div>`
    case 'combat':return ''
    case 'map':return map(r)
    case 'draft':case 'shop':{
      const shop=r.screen==='shop'
      return heading(shop?'Brass market':'Battle won &nbsp; +'+r.reward+' gold',shop?'Trade in the ashes':'Choose a card')+
        (loot&&!shop?'<p>'+loot+'</p>':'')+
        '<div class="choices">'+r.offers.map((c,i)=>c?`<div>${face(c,shop?'buy':'draft',i,'',shop&&r.gold<price(c)?'disabled':'')}${shop?'<p>◆ '+price(c)+'</p>':''}</div>`:'<div class="sold">Sold</div>').join('')+'</div>'+
        (shop?btn('remove','Remove a card · '+rules.remove+' gold','','',r.gold<rules.remove||r.deck.length<=5)+btn('leave','Leave'):btn('draft','Skip draft',-1))
    }
    case 'rest':return heading('Quiet embers','The last hearth')+emblem('fire')+btn('heal','Heal '+rules.heal+' HP','','primary')+btn('upgrade','Upgrade a card')
    case 'treasure':return heading('Treasure','Relic acquired')+'<p>'+loot+'</p>'+btn('leave','Continue','','primary')
    default:{
      const win=r.screen==='victory',t=Math.floor(r.elapsed/1000)
      return heading(win?'Crown of Ash defeated':'Felled by '+r.cause,win?'Tower conquered':'The ember fades')+
        `<p>Floor${win?'s cleared':' reached'} &nbsp; ${r.path.length} &nbsp; · &nbsp; Cards drafted &nbsp; ${r.drafted} &nbsp; · &nbsp; Damage &nbsp; ${r.damage} &nbsp; · &nbsp; Time &nbsp; ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}</p>
        <p>Run ${runs} &nbsp; · &nbsp; Best floor ${best} &nbsp; · &nbsp; Seed ${r.seed}</p>`+btn('again','Play again','','primary')
    }
  }
}
function overlay(r){
  const k=r.overlay
  if(!k)return ''
  if(k==='map')return map(r,true)
  if(k==='help')return heading('Field notes','How to climb')+`<article>Choose a glowing room. Defeat the Crown on floor 10. HP carries between battles.<br><br>Click a card, then a foe if needed. Use 1–9 for cards, Q/W/R for foes, E to end turn and Esc to cancel. Unused cards go to discard. When draw runs out, discard reshuffles.<br><br>Block lasts until your next turn. Strength adds damage per hit. Weak reduces attack by 35%. Exposed increases incoming attack damage by 50%. Burn ignores Block before foes act, then drops by one.<br><br>Powers last all battle. Exhaust removes a card for this fight. Armor grants Block and Kindle applies Burn each turn. Hand limit is 10.</article>`+btn('close','Back')
  const cards=k==='draw'||k==='discard'?r.b[k].slice().sort((a,b)=>a.id-b.id):r.deck
  return heading('Collection · '+cards.length,{remove:'Remove one card',upgrade:'Choose an upgrade',draw:'Draw pile · unordered',discard:'Discard pile',deck:'Your deck'}[k])+
    '<div class="collection">'+cards.map((c,i)=>k==='upgrade'?face(c.plus?c:improve(c),'forge',i,'',c.plus?'disabled':''):face(c,k==='remove'?'sell':'',i)).join('')+'</div>'+btn('close','Back')
}
let background
export function render(r,runs,best){
  const previous={}
  for(const el of document.querySelectorAll('.foe,#unithero')){
    previous[el.id.slice(4)]=el.getBoundingClientRect()
  }
  const title=r.screen==='title'
  if(background!==title){paintTower($('canvas'),title);background=title}
  $('main').className=r.screen
  $('#hud').innerHTML=title?'':hud(r)
  const hand=$('#hand')
  const deal=r.screen==='combat'&&(!hand.children.length||Number(hand.dataset.turn)!==r.b.turn)
  hand.classList.toggle('deal',deal)
  hand.dataset.turn=r.b?.turn
  $('#stage').innerHTML=hand.innerHTML=''
  if(r.screen==='combat')combat(r)
  $('#room').innerHTML=room(r,runs,best)
  $('#overlay').innerHTML=overlay(r)
  effects(r,previous)
}
