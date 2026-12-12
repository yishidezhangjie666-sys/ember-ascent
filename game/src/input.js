export function bind(state,act){
  function fit(){
    document.querySelector('main').style.scale=Math.min(innerWidth/1280,innerHeight/800)
  }
  fit()
  addEventListener('resize',fit)
  addEventListener('click',e=>{
    const el=e.target.closest('[data-act]')
    if(!state().busy&&el&&!el.disabled)act(el.dataset.act,Number(el.dataset.i))
  })
  addEventListener('keydown',e=>{
    const r=state(),key=e.key.toLowerCase()
    if(e.repeat||r.busy)return
    if(key==='escape')act('close')
    else if(!r.overlay){
      if(key==='enter'&&r.screen==='title')act('start')
      if(r.screen==='combat'){
        if(key==='e')act('end')
        if(+key)act('card',+key-1)
        if('qwr'.includes(key)&&r.b.foes['qwr'.indexOf(key)])act('enemy','qwr'.indexOf(key))
      }
    }
  })
}
