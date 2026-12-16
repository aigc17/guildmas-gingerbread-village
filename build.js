/**
 * [INPUT]: 读取 src 模板、样式、入口、雪村模型、乘车镜头及 Three.js 许可。
 * [OUTPUT]: 生成内联资源的 index.html。
 * [POS]: 发布边界。离线页面与 Pages 共用同一产物。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {Scene,PerspectiveCamera} from "three"
import {village} from "./src/village.js"
const preview=village(new Scene())
preview.tick(0)
if(preview.homes.length!==3)throw Error("发布中止：雪村必须包含三栋房屋")
if(preview.bots.length!==5)throw Error("发布中止：缺少村庄机器人")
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
