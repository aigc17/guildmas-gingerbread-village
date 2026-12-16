/**
 * [INPUT]: 读取结局帧的天空与雪村画布。
 * [OUTPUT]: 生成 PNG 贺卡，提供本机保存和系统分享。
 * [POS]: 结局交付层。只在本机合成，分享由玩家触发。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
export function postcard(sky,world){
  const dialog=document.querySelector('dialog')
  const save=dialog.querySelector('a'),share=dialog.querySelector('#share')
  const image=dialog.querySelector('img')
  const art=document.createElement('canvas')
  art.width=art.height=1200
  const c=art.getContext('2d')
  let file
  dialog.querySelector('#back').onclick=()=>dialog.close()
  share.onclick=async()=>{
    try{await navigator.share({files:[file],title:'Happy Guildmas!'})}
    catch(err){if(err.name!=='AbortError')dialog.querySelector('p').textContent='Save the PNG to share it from your photos.'}
  }
  return ()=>{
    for(const layer of [sky,world]){
      const size=Math.min(layer.width,layer.height)
      c.drawImage(layer,(layer.width-size)/2,(layer.height-size)/2,size,size,0,0,1200,1200)
    }
    const shade=c.createLinearGradient(0,0,0,1200)
    for(const [at,color] of [[0,'#070d2a'],[.21,'#070d2a00'],[.78,'#070d2a00'],[1,'#070d2a']])shade.addColorStop(at,color)
    c.fillStyle=shade;c.fillRect(0,0,1200,1200)
    c.strokeStyle='#ffdc99';c.lineWidth=3;c.strokeRect(24,24,1152,1152)
    c.textAlign='center'
    c.fillStyle='#fff0c6';c.font='italic 94px Georgia'
    c.fillText('Happy Guildmas!',600,139)
    c.font='bold 27px system-ui'
    c.fillText('✦    THE LAST CHRISTMAS DELIVERY    ✦',600,1044)
    c.font='italic 43px Georgia'
    c.fillText('Five gifts delivered  ·  With love from muqi',600,1114)
    art.toBlob(blob=>{
      if(save.hasAttribute('href'))URL.revokeObjectURL(save.href)
      file=new File([blob],save.download,{type:'image/png'})
      image.src=save.href=URL.createObjectURL(file)
      share.hidden=!navigator.canShare?.({files:[file]})
      document.querySelector('#card').hidden=false
      document.querySelector('#card').onclick=()=>dialog.showModal()
      dialog.showModal()
    })
  }
}
