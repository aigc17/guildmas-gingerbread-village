/**
 * [INPUT]: 读取页面控件、Three.js 相机、village 场景与 skyShow 远景。
 * [OUTPUT]: 同步点灯、祝福、昼夜、乘车视角、烟花与音乐。
 * [POS]: 运行入口。让画布、键盘和触控共享状态。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {village} from './village.js'
import {skyShow} from './sky.js'
const $=s=>document.querySelector(s)
const canvas=$('#world'), sky=$('#sky'), status=$('[role=status]')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,120)
const orbit=new OrbitControls(camera,canvas)
orbit.enablePan=false
orbit.enableDamping=!reduced
orbit.minPolarAngle=.33
orbit.maxPolarAngle=1.39
orbit.minZoom=.74
orbit.maxZoom=2.5
function reset(){
  if(!orbit.enabled)ride(false)
  camera.position.set(3.3,16.8,34)
  orbit.target.set(0,1.8,0)
  camera.zoom=1
  camera.updateProjectionMatrix()
  orbit.update()
}
reset()
$('#reset').onclick=reset
const fill=new T.HemisphereLight(0xbdd7ff,0xb2a1eb,1.12)
const key=new T.DirectionalLight(0xffdfb9,1.33)
key.position.set(-6,12,5)
key.castShadow=true
key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{top:10,bottom:-10,left:-10,right:10,near:.5,far:35})
key.shadow.normalBias=.025
const rim=new T.DirectionalLight(0x9bccff,1.35)
rim.position.set(4,6,-5)
scene.add(fill,key,rim)
const {homes,tick,cars,cabView}=village(scene)
const skyLayer=skyShow(sky)
renderer.autoClear=false
const cab=new T.PerspectiveCamera(76,1,.06,100)
let riding=false
function ride(active){
  riding=active
  orbit.enabled=!active
  if(!homes.some(h=>h.lit))hint()
  document.body.classList.toggle('riding',active)
  $('#ride').setAttribute('aria-pressed',active)
  $('#ride span').textContent=active?'Exit train':'Ride train'
}
$('#ride').onclick=()=>ride(!riding)
addEventListener('keydown',e=>{if(e.key==='Escape')ride(false)})
// 窗口的柔光沿镜头方向展开，墙面负责遮挡。
const glow=document.createElement('canvas')
glow.width=glow.height=96
const brush=glow.getContext('2d')
const fade=brush.createRadialGradient(48,48,0,48,48,48)
fade.addColorStop(0,'#ffdf8aaa')
fade.addColorStop(.42,'#ff9a3733')
fade.addColorStop(1,'#ff751700')
brush.fillStyle=fade
brush.fillRect(0,0,96,96)
const bloom=new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,depthWrite:false})
for(const h of homes){
  h.halos=new T.Group()
  h.halos.visible=false
  h.g.add(h.halos)
  for(const x of [-.98,.98,0]){
    const glow=new T.Sprite(bloom)
    glow.position.set(x,x?1.22:2.83,1.49)
    glow.scale.setScalar(2.38)
    h.halos.add(glow)
  }
}
const names=['Cinnamon Cottage','Peppermint Chapel','Gumdrop Manor']
const greetings=['Sweet cheer to every guild member. Happy Guildmas!','Warm windows, warm hearts. Merry Guildmas!','Snow outside, glow inside. Happy Guildmas!']
const controls=$('section')
let day=false
function hint(){
  status.textContent=riding?'All aboard! Light the windows as you pass.':innerWidth<640?'Tap a house to light it · Drag to orbit':'Light all three houses for a surprise  ·  Drag to orbit'
}
hint()
function toggle(i){
  const home=homes[i]
  home.lit=!home.lit
  home.halos.visible=home.lit
  home.glass.emissive.set(home.lit?0xffae30:0x130e24)
  home.light.intensity=home.lit?5.5:0
  home.glass.color.set(home.lit?0xffed88:0x664458)
  controls.children[i].setAttribute('aria-pressed',home.lit)
  const count=homes.filter(h=>h.lit).length
  if(!count)hint()
  else status.textContent=count===3?'✦  The village is glowing! Happy Guildmas, muqi!  ✦':home.lit?greetings[i]:count+' of 3 houses lit'
  if(audio&&playing){
    chime([523,659,784][i])
    if(count===3)[784,988,1047,1568].forEach((n,j)=>chime(n,.18*(j+1)))
  }
}
names.forEach((name,i)=>{
  const button=document.createElement('button')
  button.textContent=name
  button.setAttribute('aria-pressed','false')
  button.onclick=()=>toggle(i)
  controls.append(button)
})
const targets=[...homes.map(h=>h.g),...cars]
const ray=new T.Raycaster()
function hit(e){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},riding?cab:camera)
  const first=ray.intersectObjects(targets,true).find(h=>h.object.isMesh&&!h.object.material.transparent&&h.object.parent.visible)
  if(cars.includes(first?.object.parent))return homes.length
  return homes.findIndex(h=>h.g===first?.object.parent)
}
let start
canvas.addEventListener('pointerdown',e=>{start=e.isPrimary?e:null})
canvas.addEventListener('pointermove',e=>{
  if(e.buttons){
    if(start&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)>5)start=null
    canvas.style.cursor='grabbing'
  }else if(e.pointerType==='mouse')canvas.style.cursor=hit(e)>=0?'pointer':'grab'
})
canvas.addEventListener('pointerup',e=>{
  if(start&&start.pointerId===e.pointerId){
    const i=hit(e)
    if(i===homes.length)ride(!riding)
    else if(i>=0)toggle(i)
  }
  canvas.style.cursor='grab'
  start=null
})
function resize(){
  const w=innerWidth,h=innerHeight
  const a=w/h,s=Math.max(9.2/a,9.35)
  Object.assign(camera,{left:-s*a,right:s*a,top:s,bottom:-s})
  camera.updateProjectionMatrix()
  cab.aspect=a
  cab.fov=a<1?89:76
  cab.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,2400/w))
  renderer.setSize(w,h,false)
  skyLayer.resize(day)
}
resize()
addEventListener('resize',resize)
$('#sun').onclick=e=>{
  day=!day
  document.body.classList.toggle('day',day)
  e.currentTarget.setAttribute('aria-pressed',day)
  fill.color.set(day?0xfff6ff:0xbdd7ff)
  fill.intensity=day?1.82:1.12
  key.intensity=day?2.3:1.33
  skyLayer.resize(day)
}
// 由用户手势启动原创八音盒旋律。
let audio,playing=false,timer,index=0
function chime(f,delay=0){
  const osc=audio.createOscillator(),gain=audio.createGain()
  const t=audio.currentTime+delay
  osc.frequency.value=f
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.065,t+.015)
  gain.gain.exponentialRampToValueAtTime(.0001,t+1.45)
  osc.connect(gain).connect(audio.destination)
  osc.start(t);osc.stop(t+1.5)
}
$('#music').onclick=async e=>{
  const button=e.currentTarget
  audio??=new AudioContext()
  playing=!playing
  button.setAttribute('aria-pressed',playing)
  clearInterval(timer)
  if(!playing)return audio.suspend()
  await audio.resume()
  if(!playing)return
  const tune=[72,76,79,83,81,79,76,74,71,74,79,86,83,79,76,74,69,72,76,79,81,84,83,79,77,76,74,71,72,79,76,67]
  function beat(){
    const midi=tune[index%tune.length]
    chime(440*2**((midi-69)/12))
    if(index%4===0)chime(440*2**((midi-93)/12))
    index++
  }
  beat();timer=setInterval(beat,400)
}
const flakes=new Float32Array(3*1800).map(()=>Math.random()*48-24)
const heights=flakes.slice()
const flurry=new T.BufferGeometry()
flurry.setAttribute('position',new T.BufferAttribute(flakes,3))
const snow=new T.Points(flurry,new T.PointsMaterial({size:.069,transparent:true,opacity:.66,depthWrite:false}))
scene.add(snow)
let last=0,elapsed=0,trainTime=0
function frame(now){
  requestAnimationFrame(frame)
  if(now-last<30)return
  const dt=Math.min((now-last)*.001,.08)
  if(!reduced)elapsed+=dt
  if(!reduced||riding)trainTime+=dt
  last=now
  orbit.update()
  if(!reduced){
    for(let i=1;i<flakes.length;i+=3)flakes[i]=24-(24-heights[i]+elapsed*1.32)%48
    flurry.attributes.position.needsUpdate=true
  }
  snow.position.x=.65*Math.sin(elapsed)
  tick(elapsed,trainTime,riding)
  if(riding)cabView(cab)
  snow.material.size=riding?.024:.069
  renderer.clear()
  skyLayer.render(renderer,elapsed,homes.every(h=>h.lit))
  renderer.render(scene,riding?cab:camera)
}
requestAnimationFrame(frame)
