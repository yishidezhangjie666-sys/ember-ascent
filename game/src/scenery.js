import {seeded} from './random.js'
export function paintTower(canvas,title){
  const c=canvas.getContext('2d'),rng=seeded(123)
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
  function glow(x,y,r,a,b){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,a);g.addColorStop(1,b)
    rect(x-r,y-r,r*2,r*2,g)
  }
  const sun=title?903:550
  rect(0,0,1280,800,'#23192c')
  glow(sun,315,660,'#ffad51','#75283a00')
  glow(sun,310,340,'#ffe183','#f5472300')
  c.beginPath();c.arc(sun,285,title?184:94,0,7);c.fillStyle='#ffdb87';c.fill()
  for(let i=0;i<63;i++){
    let x=rng()*1280,y=70+rng()*330
    path(`M${x-200} ${y}l160 -5 47 -8 130 14Z`,'#84273832')
  }
  function spire(x,y,w,color){
    rect(x-w/2,y,w,800-y,color)
    path(`M${x-w*.65} ${y}l${w*.45} ${-w*.62} ${w*.2} ${-w*1.4} ${w*.2} ${w*1.4} ${w*.45} ${w*.62}Z`,color)
    for(let j=0;j<7;j++)if(rng()>.35)rect(x-w*.1,y+8+j*w*.7,w*.12,w*.3,'#ff953790')
  }
  for(let k=0;k<3;k++)for(let x=0;x<1280;x+=14+rng()*35){
    spire(x,310+k*45-rng()*77,12+rng()*36,['#993e3b','#692938','#361e32'][k])
  }
  if(title){
    for(let i=-2;i<=2;i++)spire(903+i*62,237+Math.abs(i)*105,i?65:84,'#211729')
    for(let i=0;i<6;i++){
      const y=250+i*65,w=52+i*12
      rect(903-w,y,w*2,12,'#110f1a')
      for(let j=-1;j<=1;j++)rect(900+j*24,y+22,7,22,'#ff843b')
    }
    glow(263,425,790,'#100e19','#100e1900')
  }else{
    for(let x=-60;x<1440;x+=400){
      c.save();c.translate(x,0)
      path('M0 0H400V440H353V270Q353 160 200 76Q47 160 47 270V440H0Z','#391f2c')
      path('M0 0H400V440H364V270Q364 142 200 60Q36 142 36 270V440H0Z','#161421')
      for(let i=0;i<6;i++){
        rect(-43,202+42*i,86,41,'#261c29')
        rect(35,202+42*i,8,41,'#673033')
        rect(-43,202+42*i,5,41,'#763439')
      }
      for(const y of [195,395,420]){
        rect(-58,y,116,21,'#15111b');rect(-58,y,116,4,'#904637')
      }
      c.restore()
    }
    for(let i=0;i<36;i++)rect(i*37,400+rng()*10,32,50,'#241825')
    rect(0,436,1280,364,'#16121c')
    for(let i=0;i<6;i++){
      const y=436+i*i*5
      for(let j=-1;j<12;j++){
        const x=j*146+(i%2)*73
        path(`M${x} ${y}h142l${(x-640)*.06} ${i*10+4}h-149Z`,['#754035','#5b3033','#402331','#301e2a','#241927','#191521'][i])
      }
    }
    for(let x of [62,1160]){
      glow(x,349,140,'#ff6415ad','#ff470000')
      for(let j=0;j<15;j++){
        const a=x-25+rng()*50
        path(`M${a} 370q-17 -25 5 ${-30-rng()*60}q-3 21 10 42L${a} 370`,j<8?'#ff6518':'#ffd361')
      }
      path(`M${x-51} 358h102l-33 36 9 70h-54l9 -70Z`,'#150f19')
      rect(x-51,357,102,5,'#ff9845')
    }
  }
  const v=c.createLinearGradient(0,0,0,800)
  v.addColorStop(0,'#0c0915ee');v.addColorStop(.32,'#10091800');v.addColorStop(.56,'#10091800');v.addColorStop(.8,'#0e0c16f5')
  rect(0,0,1280,800,v)
  for(let i=0;i<245;i++){
    c.save();c.translate(rng()*1280,rng()*800);c.rotate(.45)
    rect(0,0,rng()*3,rng()*7,rng()>.6?'#ffb34e':'#ff582995');c.restore()
  }
}
