/**
 * [INPUT]: 使用 workshop 的造型工具和 Three.js 材质。
 * [OUTPUT]: 提供五个角色、包裹造型和动态足迹。
 * [POS]: 角色层。把道具挂在手臂上，让动作与道具同步。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import * as T from 'three'
import {box,ball,tube,group,bake,candy,snow,star,gold,pi} from './workshop.js'
const ink=0x182338
const eyes=new T.MeshBasicMaterial({color:0x9affff})
export function parcel(g,c){
  box(g,c,0,0,0,.34,.33,.34)
  box(g,gold,0,0,0,.065,.35,.35)
  box(g,gold,0,0,0,.35,.35,.065)
  for(const s of [-1,1])ball(g,gold,.066*s,.2,0,.08,.05,.05)
}
export function crew(scene){
  const jobs=[
    ['Night Owl',-5.03,3.38,.55],
    ['Wrapper',-2.54,3.38,.15],
    ['Foreman',.55,1.78,-.32],
    ['Closer',5.06,3.22,-.38],
    ['Dispatcher',0,5.44,0]
  ]
  const bots=jobs.map(([name,x,z,yaw],i)=>{
    const bot=group(scene,x,0,z),coat=candy[i]
    bot.name=name
    bot.rotation.y=yaw
    for(const s of [-1,1])ball(bot,ink,.142*s,.09,0,.12,.09,.18)
    ball(bot,coat,0,.34,0,.28,.26,.23)
    box(bot,snow,0,.36,.21,.22,.13,.035)
    tube(bot,ink,0,.58,0,.135,.15)
    bake(bot)
    const head=group(bot,0,.77,0)
    ball(head,snow,0,0,0,.386,.29,.31)
    ball(head,ink,0,-.015,.12,.346,.231,.239)
    for(const s of [-1,1]){
      ball(head,coat,s*.36,0,0,.07,.14,.14)
      ball(head,eyes,s*.112,0,.345,.037,.071,.022)
    }
    tube(head,ink,0,.32,0,.018,.19)
    ball(head,coat,0,.43,0,.066)
    bake(head)
    const arm=group(bot,.255,.43,.02)
    tube(arm,ink,.106,0,0,.054,.23).rotation.z=pi/2
    ball(arm,snow,.245,0,0,.099)
    const tool=group(arm,.25,0,.04)
    if(i===0){
      tube(tool,ink,0,-.15,0,.025,.2)
      box(tool,gold,0,-.31,0,.23,.24,.23)
      box(tool,eyes,0,-.31,0,.18,.19,.24)
    }else if(i===1){
      parcel(tool,0xe64644)

    }else if(i===2){
      tube(tool,0x934621,0,.1,0,.035,.55)
      star(tool,0,.43,0,.16)
    }else if(i===3){
      tube(tool,0x794631,0,.15,0,.035,.55)
      box(tool,ink,0,.41,0,.35,.16,.18)
    }else{
      tube(tool,snow,0,.21,0,.026,.62)
      box(tool,0xeb3437,.18,.39,0,.35,.25,.036)
    }
    bake(arm)
    ball(bot,snow,-.31,.34,.1,.105)
    return {bot,head,arm,x}
  })
  const prints=Array.from({length:10},(_,i)=>{
    const mat=new T.MeshBasicMaterial({color:0x707da3,transparent:true,depthWrite:false})
    return ball(scene,mat,0,.018,5.44+(i%2?.1:-.1),.125,.014,.065)
  })
  function animate(t){
    const step=Math.floor(t*3)
    prints.forEach((mark,i)=>{
      const age=(step-i+10)%10
      mark.position.x=1.65*Math.sin((step-age)*.16)
      mark.material.opacity=step<age?0:.54*(1-age/10)
    })
    bots.forEach(({head,bot,arm,x},i)=>{
      const cycle=t*(1.7+i*.23)+i
      head.rotation.y=.34*Math.sin(cycle*.63)
      head.rotation.z=.09*Math.sin(cycle)
      arm.rotation.z=[.12,.36,.5,.78,.65][i]*Math.sin(cycle)+.18
      bot.position.y=.038*Math.abs(Math.sin(cycle))
      if(i===4)bot.position.x=x+1.65*Math.sin(t*.48)
    })
  }
  return {bots,animate}
}
