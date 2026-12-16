/**
 * [INPUT]: 使用 workshop 造型工具、crew 道具和 delivery 坐标。
 * [OUTPUT]: 提供房屋、列车、角色、礼盒、车载视角和逐帧更新。
 * [POS]: 场景层。按运动边界合批，独立控制每户窗光。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import * as T from 'three'
import {pi,tau,snow,red,gold,pine,candy,cream,group,shape,box,tube,ball,ring,bake,star} from './workshop.js'
import {stops} from './delivery.js'
import {crew,parcel} from './crew.js'
const bulbs=new T.MeshBasicMaterial({color:0xbd6844})
function tree(g,x,z,h,festive=false){
  const f=group(g,x,0,z)
  f.scale.setScalar(h)
  tube(f,0x6b3c32,0,.15,0,.046,.3)
  for(let i=0;i<3;i++){
    const y=.34+i*.205,r=.27-i*.045
    tube(f,pine,0,y,0,r,.46,0,9)
    tube(f,snow,0,y+.055,0,r*.89,.405,0,9)
    if(festive)for(let j=0;j<9;j++){
      const a=j*tau/9
      ball(f,j%2?bulbs:red,r*.86*Math.sin(a),y-.155,r*.86*Math.cos(a),.028)
    }
  }
  if(festive)star(g,x,h+.13,z,.23)
}
function windowPane(g,glass,x,y,z){
  box(g,snow,x,y,z,.7,.91,.12)
  box(g,glass,x,y,z+.07,.56,.77,.06)
  box(g,0xb5def2,x-.16,y+.21,z+.104,.024,.22,.01).rotation.z=-.55
  box(g,0xa04c28,x,y,z+.11,.045,.78,.04)
  box(g,0xa04c28,x,y,z+.11,.57,.05,.04)
  box(g,snow,x,y-.47,z,.81,.12,.3)
}
function house(parent,i,x,z,angle){
  const g=group(parent,x,0,z), glass=new T.MeshStandardMaterial({color:0x484572,roughness:.14,metalness:.24})
  g.rotation.y=angle
  const wall=[0xc06a2e,0xe7a467,0xea8092][i], roof=[0x8e3823,red,0xb03259][i]
  box(g,wall,0,1.15,0,3,2.3,2.5)
  box(g,snow,0,.1,0,3.16,.2,2.65)
  const face=new T.Shape()
  face.moveTo(-1.5,0);face.lineTo(0,1.5);face.lineTo(1.5,0)
  shape(g,new T.ExtrudeGeometry(face,{depth:2.5,bevelEnabled:false}),wall,0,2.3,-1.25)
  for(const s of [-1,1]){
    const slope=group(g,.88*s,2.96,0)
    slope.rotation.z=-s*pi/4
    box(slope,roof,0,0,0,2.55,.26,3.14)
    box(slope,snow,0,.15,0,2.59,.14,3.2)
    for(let j=0;j<7;j++)ball(slope,snow,-1.18+.38*j,.23,-1.39,.32,.08+.06*Math.sin(j*3.8)**2,.26)
    for(let j=0;j<10;j++){
      ball(slope,snow,j*.27-1.21,.08,1.58,.155,.23,.12)
      ball(slope,j%2?cream:candy[j%5],j*.27-1.21,-.08,1.67,.081)
      ball(slope,snow,1.28*s,.1,j*.32-1.44,.16,.23,.18)
    }
    for(let j=0;j<6;j++){
      if(i===1)box(slope,red,0,.23,j*.55-1.4,2.58,.04,.23)
      else for(let k=0;k<4;k++)ball(slope,i===2?candy[(j+k)%5]:0xe59550,k*.59-.9,.21,j*.5-1.28,.18,.13,.18)
    }
    windowPane(g,glass,s*.98,1.22,1.27)
    const side=group(g,s*1.51,0,0)
    side.rotation.y=s*pi/2
    for(const a of [-.54,.54])windowPane(side,glass,a,1.22,0)
    for(let j=0;j<9;j++)tube(g,j%2?red:snow,s*1.48,.14+j*.25,1.25,.096,.25)
  }
  const rear=group(g,0,0,-1.26)
  rear.rotation.y=pi
  for(const x of [-.8,.8])windowPane(rear,glass,x,1.25,0)
  ring(rear,pine,0,2.6,.07,.34,.094)
  ball(rear,red,0,2.28,.15,.115)
  tube(g,glass,0,2.83,1.28,.29,.09).rotation.x=pi/2
  ring(g,snow,0,2.83,1.35,.33,.07)
  box(g,snow,0,.81,1.3,.93,1.64,.12)
  box(g,i===2?pine:red,0,.76,1.39,.76,1.51,.1)
  ring(g,pine,0,1.05,1.48,.19,.065)
  ball(g,gold,.23,.62,1.47,.065)
  for(let j=0;j<3;j++)box(g,snow,0,.23-j*.09,1.56+j*.22,1.1,.14,.26)
  if(i===1){
    box(g,wall,0,4.05,0,1.22,2.1,1.22)
    windowPane(g,glass,0,4.43,.62)
    box(g,snow,0,5.1,0,1.55,.18,1.55)
    for(let j=0;j<8;j++)tube(g,j%2?snow:red,0,5.3+j*.24,0,1.14-j*.14,.24,1-j*.14,4).rotation.y=pi/4
    star(g,0,7.3,0,.4)
  }else{
    box(g,roof,-.94,3.56,-.54,.48,1.42,.51)
    box(g,snow,-.94,4.27,-.54,.6,.18,.63)
  }
  if(i===2){
    tube(g,wall,1.41,1.67,.59,.58,3.34)
    tube(g,pine,1.41,4.11,.59,.83,1.7,0)
    for(let j=0;j<12;j++)ball(g,snow,1.41+.75*Math.sin(j*pi/6),3.33,.59+.75*Math.cos(j*pi/6),.21)
    windowPane(g,glass,1.41,2.63,1.16)
    ball(g,gold,1.41,5,.59,.15)
  }
  bake(g)
  const light=new T.PointLight(0xff922c,0,5)
  light.position.set(0,1.5,2.22)
  g.add(light)
  return {g,glass,light,lit:false}
}
const rail=7.05
function railway(base,parent){
  for(const r of [rail-.24,rail+.24])ring(base,0x523e46,0,.115,0,r,.054).rotation.x=pi/2
  for(let j=0;j<88;j++){
    const a=j*tau/88
    box(base,0x976047,rail*Math.sin(a),.045,rail*Math.cos(a),.17,.1,.86).rotation.y=a
  }
  return Array.from({length:4},(_,i)=>{
    const car=group(parent),c=[red,pine,red,0x23558b][i]
    box(car,c,0,.51,0,1.48,.24,.84)
    for(const s of [-1,1])for(const x of [-.48,.48]){
      tube(car,0x36293a,x,.32,s*.4,.22,.12).rotation.x=pi/2
      ball(car,gold,x,.32,s*.47,.1)
    }
    if(!i){
      box(car,red,-.38,1,0,.69,.87,.76)
      box(car,cream,-.38,1.12,0,.42,.37,.78)
      box(car,pine,-.38,1.52,0,.94,.16,.96)
      tube(car,0x284253,.32,.89,0,.34,.88).rotation.z=pi/2
      tube(car,0x372536,.54,1.37,0,.115,.46,.19)
      ball(car,cream,.79,.93,0,.145)
    }else{
      box(car,c,0,.86,0,1.35,.62,.76)
      for(const x of [-.44,0,.44])box(car,cream,x,.89,0,.27,.32,.78)
      box(car,snow,0,1.22,0,1.47,.14,.9)
    }
    bake(car)
    return car
  })
}
export function village(scene){
  const base=group(scene),cars=railway(base,scene)
  tube(base,0x864629,0,-.73,0,8.08,1.05,8.18,96)
  tube(base,snow,0,-.22,0,8.26,.44,8.18,96)
  ring(base,0xffcb85,0,-.98,0,8.13,.065).rotation.x=pi/2
  for(let j=0;j<96;j++){
    const a=j*tau/96
    ball(base,snow,8.06*Math.sin(a),-.32,8.06*Math.cos(a),.31,.29+.21*Math.sin(j*7)**2,.31)
    ball(base,j%2?cream:red,8.16*Math.sin(a),-.81,8.16*Math.cos(a),.084)
  }
  const homes=[house(scene,0,-3.73,.54,.36),house(scene,1,0,-2.41,0),house(scene,2,3.54,.5,-.32)]
  for(let j=0;j<13;j++){
    const a=(j-6)*.21
    tree(base,5.56*Math.sin(a),-5.56*Math.cos(a),j%3===0?2.35:1.12+.66*Math.sin(7*j)**2)
  }
  const festiveTrees=[[-5.72,1.86,2.8],[5.69,1.9,2.15],[-4.4,3.65,1.5],[4.04,3.9,1.7],[-1.33,2.25,2.5],[1.32,.97,1.55]]
  for(const [x,z,h] of festiveTrees)tree(base,x,z,h,true)
  for(let j=0;j<23;j++){
    const a=(j-11)*.104
    box(base,j%2?snow:0xf47769,3.52*Math.sin(a),.034,1.15+3.52*Math.cos(a),.34,.06,.69).rotation.y=a
  }
  for(let j=0;j<12;j++)box(base,j%2?0xf47769:snow,0,.037,-.37+j*.4,.69,.07,.38)
  const man=group(base,1.29,0,3.19)
  ball(man,snow,0,.49,0,.53);ball(man,snow,0,1.18,0,.39)
  tube(man,red,0,.89,0,.4,.15)
  tube(man,0x201e34,0,1.56,0,.47,.09);tube(man,0x201e34,0,1.76,0,.3,.39)
  for(const x of [-.14,.14])ball(man,0x241926,x,1.26,.35,.046)
  tube(man,0xff6800,0,1.16,.5,.087,.32,0).rotation.x=pi/2
  const droids=crew(scene)
  const parcels=stops.map(({x,z},i)=>{
    const gift=group(scene,x,.42,z)
    parcel(gift,candy[i])
    gift.scale.setScalar(2.05)
    bake(gift)
    gift.visible=false
    return gift
  })
  bake(base)
  base.children.forEach(m=>{m.receiveShadow=true;m.castShadow=true})
  for(const h of homes)h.g.children.forEach(m=>{m.castShadow=true})
  for(const c of cars)c.children.forEach(m=>{m.castShadow=true})
  const puffs=Array.from({length:24},()=>ball(scene,new T.MeshBasicMaterial({color:0xfff3ee,transparent:true,depthWrite:false}),0,0,0,1))
  const garland=group(scene)
  for(const [x,z,h] of festiveTrees){
    for(let j=0;j<3;j++){
      const radius=h*(.27-j*.045)*.87
      for(let k=0;k<8;k++){
        const angle=k*pi/4
        ball(garland,cream,x+radius*Math.sin(angle),h*(.185+j*.205),z+radius*Math.cos(angle),.087)
      }
    }
  }
  bake(garland)
  const gift=group(scene)
  // 星光从村庄两侧升起，保持中央教堂可见。
  for(const sign of [-1,1])for(let j=0;j<12;j++){
    const a=j*tau/12
    const r=j%2?1.08:1.55
    star(gift,sign*5.65+Math.cos(a)*r,4.8+Math.sin(a)*r,-.6,j%2?.068:.14)
  }
  for(let j=0;j<5;j++)star(gift,(j-2)*1.26,6.35-Math.abs(j-2)*.46,2,.25)
  bake(gift)
  const speed=.19
  function cabView(camera){
    const engine=cars[0],a=engine.rotation.y
    camera.position.copy(engine.position)
    camera.position.y=2.23
    const look=a+(camera.aspect<1?.71:.79)
    camera.lookAt(camera.position.x+Math.cos(look),2.12,camera.position.z-Math.sin(look))
  }
  function tick(t,trainTime=t,riding=false){
    droids.animate(t)
    for(const pack of parcels)if(pack.visible){
      pack.position.y=.47+.105*Math.sin(t*3)
      pack.rotation.y=.38*Math.sin(t*1.9)
    }
    bulbs.color.set(homes.every(h=>h.lit)?0xffffb0:0xbd6844)
    cars.forEach((car,j)=>{
      const a=speed*trainTime-.245*j
      car.position.set(rail*Math.sin(a),.04,rail*Math.cos(a))
      car.rotation.y=a
    })
    puffs.forEach((b,j)=>{
      const k=Math.floor(j/8),u=(t*.48+j/8)%1
      const a=speed*(trainTime-u*2)+.077
      b.visible=k!==0||!riding
      if(!k)b.position.set(rail*Math.sin(a),1.6,rail*Math.cos(a))
      else b.position.set(-.94,4.39,-.54).applyMatrix4(homes[k===1?0:2].g.matrix)
      b.position.y+=u*2.2
      b.position.x+=u*.7
      b.scale.setScalar(.105+.24*u)
      b.material.opacity=(1-u)*.64
    })
    garland.visible=homes.every(h=>h.lit)
    gift.visible=garland.visible&&!riding
    gift.position.y=.16*Math.sin(t*2)
  }
  return {homes,parcels,tick,cars,cabView,bots:droids.bots}
}
