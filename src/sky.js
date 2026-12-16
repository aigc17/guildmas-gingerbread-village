/**
 * [INPUT]: 读取昼夜、通关进度、贺卡或窗口尺寸与动画时钟。
 * [OUTPUT]: 提供极光背景、烟花和三维雪橇的绘制入口。
 * [POS]: 远景层。雪橇独立投影，环视村庄时仍沿天际线飞行。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import * as T from 'three'
import {pi,tau,snow,red,gold,group,box,tube,ball,bake,star} from './workshop.js'
function sleigh(scene){
  const train=group(scene),cart=group(train,-1,0,0)
  for(const s of [-1,1]){
    box(cart,gold,0,-.45,s*.41,2.35,.09,.09)
    box(cart,gold,1.23,-.3,s*.41,.45,.09,.09).rotation.z=.85
    for(const x of [-.69,.69])box(cart,gold,x,-.24,s*.41,.08,.45,.08)
    box(cart,red,0,.15,s*.41,2,.44,.11)
    box(cart,gold,0,.39,s*.41,2.04,.06,.14)
    star(cart,0,.16,s*.47,.135)
    box(cart,0xe2ac58,2.08,.15,s*.32,2.3,.034,.034)
  }
  box(cart,red,0,0,0,1.98,.19,.82)
  box(cart,red,-.94,.4,0,.16,.75,.92)
  ball(cart,0x297266,-.63,.66,0,.45,.54,.42)
  ball(cart,gold,-.69,1.14,0,.14)
  ball(cart,red,.24,.76,0,.53,.62,.44)
  ball(cart,snow,.37,1.18,.06,.44,.46,.43)
  ball(cart,0xffb57a,.43,1.32,.08,.39,.29,.38)
  ball(cart,0x281729,.63,1.37,.39,.046)
  ball(cart,0xff8d60,.79,1.29,.22,.115)
  tube(cart,red,.15,1.85,.02,.45,.65,0).rotation.z=.47
  ball(cart,snow,.3,1.58,.035,.49,.11,.47)
  ball(cart,snow,-.08,2.13,.01,.13)
  bake(cart)
  const hand=group(cart,.16,.84,.43)
  tube(hand,red,0,.26,0,.125,.53)
  ball(hand,snow,0,.56,0,.16)
  const deer=[0,1].map(i=>{
    const body=group(train,1.88+1.96*i,.36+.26*i,0)
    ball(body,0xb46a32,0,0,0,.63,.32,.28)
    ball(body,snow,-.58,.12,0,.14)
    ball(body,0xb46a32,.43,.26,0,.23,.42,.24).rotation.z=-.4
    ball(body,0xc17c45,.63,.6,0,.34,.25,.22)
    ball(body,red,.95,.57,0,.093)
    ball(body,gold,.51,.16,.21,.092)
    for(const s of [-1,1]){
      ball(body,0x221832,.69,.66,s*.201,.041)
      tube(body,gold,.43,.99,.14*s,.039,.57).rotation.z=.47
      tube(body,gold,.51,1.04,.14*s,.036,.24).rotation.z=-.42
    }
    bake(body)
    const legs=[-1,1].map(s=>{
      const leg=group(body,s*.31,-.13,0)
      for(const side of [-1,1]){
        tube(leg,0x8b462a,0,-.23,side*.14,.067,.5)
        ball(leg,0x2a1720,0,-.48,side*.14,.09)
      }
      bake(leg)
      return leg
    })
    return {body,legs}
  })
  const dust=Array.from({length:17},()=>star(train,0,0,0,.064))
  return (t,width,height)=>{
    const u=(t/21+.18)%1
    const scale=Math.min(1,width/21)
    train.scale.setScalar(scale)
    train.position.set((u-.5)*(width+12*scale),height*((width<20?.185:.16)+.034*Math.sin(t*.8)),0)
    train.rotation.z=.062*Math.cos(t*.8)
    hand.rotation.z=-.5+.55*Math.sin(5*t)
    deer.forEach(({body,legs},i)=>{
      body.position.y=.36+.26*i+.12*Math.sin(5*t+i)
      legs.forEach((leg,j)=>leg.rotation.z=(j?1:-1)*(.52+.41*Math.cos(t*5+i)))
    })
    dust.forEach((d,i)=>{
      const v=(t*.76+i/dust.length)%1
      d.position.set(-2-v*4,-v*(.6+Math.sin(i*43)),0)
      d.scale.setScalar((1-v)*1.7)
      d.rotation.z=4*t+i
    })
  }
}
export function skyShow(canvas){
  const ctx=canvas.getContext('2d')
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
  camera.position.set(0,1,15)
  camera.lookAt(0,0,0)
  const sun=new T.DirectionalLight(0xfff8eb,2.3)
  sun.position.set(3,5,6)
  scene.add(sun,new T.HemisphereLight(0xfff5ef,0x9ea8ef,1.7))
  const fly=sleigh(scene)
  let w,h,day,back,last=-1,launch=null
  function resize(isDay,width=innerWidth,height=innerHeight){
    day=isDay
    w=canvas.width=width
    h=canvas.height=height
    const half=10*w/h
    Object.assign(camera,{left:-half,right:half,top:10,bottom:-10})
    camera.updateProjectionMatrix()
    back=document.createElement('canvas')
    back.width=w;back.height=h
    const c=back.getContext('2d')
    const wash=c.createLinearGradient(0,0,0,h)
    const colors=day?['#8ed4ed','#fff1cf','#95d3e1']:['#060e29','#243568','#0b132d']
    colors.forEach((color,i)=>wash.addColorStop(i*.5,color))
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    if(!day){
      for(let j=0;j<2;j++){
        for(let x=0;x<w;x+=2){
          const y=h*(.34+.085*Math.cos(x/w*8+j)+.035*Math.sin(x/w*19+j)+j*.046)
          const opacity=.34+.06*Math.sin(x*.054)+.025*Math.sin(x*.69)
          const ribbon=c.createLinearGradient(0,y-h*.22,0,y+h*.025)
          const rgb=j?'156,138,255':'69,244,195'
          ribbon.addColorStop(0,'rgba('+rgb+',0)')
          ribbon.addColorStop(.86,'rgba('+rgb+','+opacity+')')
          ribbon.addColorStop(1,'rgba('+rgb+',0)')
          c.fillStyle=ribbon
          c.fillRect(x,y-h*.22,2,h*.25)
        }
      }
      c.globalAlpha=1
      for(let j=1;j<440;j++){
        c.fillStyle=j%5?'#fff8dc99':'#ffe4b3'
        c.fillRect(w*(.618034*j%1),h*(.75487*j%1)*.6,j%4?1:2,1.4)
      }
    }
    const x=w*.17,y=h*(w<h?.268:.245),r=Math.min(w,h)*.04
    const halo=c.createRadialGradient(x,y,r,x,y,4*r)
    halo.addColorStop(0,'#ffdf9455');halo.addColorStop(1,'#ffd79100')
    c.fillStyle=halo;c.fillRect(0,0,w,h)
    c.fillStyle=day?'#fffabb':'#fff2ce'
    c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    for(let j=0;j<3;j++){
      c.fillStyle=day?['#a2cde0','#92bcd2','#84b4cb'][j]:['#253862','#19294e','#101d3d'][j]
      c.beginPath();c.moveTo(0,h)
      for(let i=0;i<=80;i++)c.lineTo(i*w/80,h*(.51+j*.1)+Math.min(w,h)*(.045*Math.sin(i*.49+4*j)+.018*Math.sin(i*1.65)))
      c.lineTo(w,h);c.fill()
    }
    last=-1
    launch=null
  }
  function fireworks(t){
    const radius=Math.min(w*.13,h*.14)
    for(let j=0;j<6;j++){
      const age=(t-j*.66)%5
      if(age<0||age>2.1)continue
      const x=w*(j%2?.81:.19)+radius*.46*Math.sin(j*2)
      const y=h*(.29+.085*Math.sin(j*8))
      ctx.strokeStyle=['#ffe498','#ff92ba','#6effed'][j%3]
      ctx.lineWidth=1.8
      ctx.beginPath()
      for(let k=0;k<60;k++){
        const a=tau*k/60,s=radius*(k%2?1:.66)
        for(const dt of [Math.max(0,age-.13),age]){
          const d=s*(1-Math.exp(-2.2*dt))
          const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d+radius*.28*dt*dt
          if(dt===age)ctx.lineTo(px,py)
          else ctx.moveTo(px,py)
        }
      }
      ctx.globalAlpha=Math.max(0,1-age/2.1)
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  return {resize,render(renderer,t,complete,arrival){
    fly(arrival,20*w/h,20)
    if(complete&&launch===null)launch=t-.32
    if(!complete)launch=null
    if(last===-1||complete||last===1){
      ctx.drawImage(back,0,0)
      if(complete)fireworks(t-launch)
      last=Number(complete)
    }
    if(arrival!==null)renderer.render(scene,camera)
    renderer.clearDepth()
  }}
}
