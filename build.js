/**
 * [INPUT]: 读取 src 模板、样式、入口、雪村模型、乘车镜头、任务规则及 Three.js 许可。
 * [OUTPUT]: 生成内联资源的 index.html。
 * [POS]: 发布边界。离线页面与 Pages 共用同一产物。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {Scene,PerspectiveCamera} from "three"
import {village} from "./src/village.js"
import {delivery,stops} from './src/delivery.js'
const preview=village(new Scene())
preview.tick(0)
if(preview.homes.length!==3)throw Error("发布中止：雪村必须包含三栋房屋")
if(preview.bots.length!==5)throw Error("发布中止：缺少村庄机器人")
const game=delivery(preview.homes)
if(stops.length!==preview.bots.length||stops.length!==preview.parcels.length)throw Error("角色与礼盒数量不匹配")
stops.forEach(({house},i)=>{
  if(game.collect(i+1))throw Error("不应跳过当前任务")
  if(house!==undefined){
    if(game.collect(i))throw Error("房屋未点亮时礼盒应隐藏")
    preview.homes[house].lit=true
  }
  if(!game.collect(i)||game.collect(i))throw Error("礼盒必须且只能领取一次")
})
if(!game.done)throw Error("收齐礼盒后应通关")
const cab=new PerspectiveCamera()
for(let t=0;t<34;t+=.5){
  preview.tick(t,t,true)
  preview.cabView(cab)
  if(![...cab.position,...cab.quaternion].every(Number.isFinite))throw Error("发布中止：列车镜头坐标无效")
}
const read=file=>readFileSync(file,'utf8')
const {outputFiles:[js]}=await build({entryPoints:['src/interaction.js'],bundle:true,supported:{'template-literal':false},minify:true,write:false})
writeFileSync('index.html',read('src/scene.html')
  .replace('<!--license-->',()=> '<!--'+read('node_modules/three/LICENSE')+'-->')
  .replace('/*style*/',()=>read('src/interaction.css'))
  .replace('/*script*/',()=>js.text.replaceAll('</script','<\\/script')))
