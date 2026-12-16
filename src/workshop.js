/**
 * [INPUT]: 使用 Three.js 几何体与合批工具。
 * [OUTPUT]: 提供共用造型、材质与合批函数。
 * [POS]: 模型基础层。房屋和角色共用同一套比例与配色。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI, tau=2*pi, snow=0xfff6eb, red=0xc52839, gold=0xffaf36, pine=0x107064
const candy=[red,0x20ae96,gold,0xf36796,0x975bc7]
const cream=new T.MeshBasicMaterial({color:0xffec96})
const paints=new Map()
function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
function shape(g,geometry,c,x,y,z){
  if(!c.isMaterial&&!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,roughness:.78}))
  const m=new T.Mesh(geometry,c.isMaterial?c:paints.get(c))
  m.position.set(x,y,z)
  g.add(m)
  return m
}
const box=(g,c,x,y,z,w,h,d)=>shape(g,new T.BoxGeometry(w,h,d),c,x,y,z)
const tube=(g,c,x,y,z,r,h,top=r,n=24)=>shape(g,new T.CylinderGeometry(top,r,h,n),c,x,y,z)
function ball(g,c,x,y,z,r,h=r,d=r){
  const b=shape(g,new T.SphereGeometry(1,12,8),c,x,y,z)
  b.scale.set(r,h,d)
  return b
}
function ring(g,c,x,y,z,r,s){
  return shape(g,new T.TorusGeometry(r,s,8,96),c,x,y,z)
}
// 静态网格按材质合并，保留组的局部坐标。
function bake(g){
  const batches=new Map()
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert()
  g.traverse(o=>{
    if(!o.isMesh)return
    if(!batches.has(o.material))batches.set(o.material,[])
    const geo=o.geometry
    if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
    batches.get(o.material).push(geo)
  })
  g.clear()
  for(const [mat,geos] of batches)g.add(new T.Mesh(mergeGeometries(geos),mat))
}
function star(g,x,y,z,r){
  const path=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*pi/5,l=i%2?r*.46:r
    path[i?'lineTo':'moveTo'](Math.sin(a)*l,Math.cos(a)*l)
  }
  path.closePath()
  return shape(g,new T.ExtrudeGeometry(path,{depth:.08,bevelSize:.025,bevelThickness:.03}),cream,x,y,z)
}

export {pi,tau,snow,red,gold,pine,candy,cream,group,shape,box,tube,ball,ring,bake,star}

// 固定颗粒分布，避免每次打开时纹理跳动。
function grain(){
  const data=new Uint8Array(128*128*4)
  let seed=47
  for(let i=0;i<data.length;i+=4){
    seed=seed*16807%2147483647
    const v=seed%100<4?85:170+seed%86
    data[i]=data[i+1]=data[i+2]=v
    data[i+3]=255
  }
  const map=new T.DataTexture(data,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(2,2)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
const texture=grain()
for(const color of [0xc06a2e,0xe7a467,0xea8092,0x864629,0xe59550]){
  paints.set(color,new T.MeshStandardMaterial({color,map:texture,bumpMap:texture,bumpScale:.17,roughness:.9}))
}
paints.set(snow,new T.MeshStandardMaterial({color:snow,bumpMap:texture,bumpScale:.033,roughness:.58}))
