let ctx,master
export let muted=false
export function toggle(){muted=!muted;if(master)master.gain.value=muted?0:.32}
export function sound(name){
  if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain();master.connect(ctx.destination);master.gain.value=muted?0:.32
    for(const f of [55,82.4,110.3,164.8]){
      const o=ctx.createOscillator(),g=ctx.createGain()
      o.frequency.value=f;g.gain.value=.035;o.connect(g).connect(master);o.start()
    }
  }
  const notes={hit:[106],play:[600],block:[950,1420],death:[230,103],draft:[440,554,660,880],boss:[110,82,55],click:[390]}
  ;(notes[name]||notes.click).forEach((f,i)=>{
    const t=ctx.currentTime+i*.075,o=ctx.createOscillator(),g=ctx.createGain()
    o.type=['play','boss','death'].includes(name)?'triangle':'sine'
    o.frequency.setValueAtTime(f,t)
    if(['hit','play','death'].includes(name))o.frequency.exponentialRampToValueAtTime(f*.18,t+.135)
    g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(name==='hit'?.8:.21,t+.009)
    g.gain.exponentialRampToValueAtTime(.0001,t+(name==='boss'?1.6:.48))
    o.connect(g).connect(master);o.start(t);o.stop(t+1.7)
  })
}
