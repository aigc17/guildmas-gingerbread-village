/**
 * [INPUT]: 读取房屋灯光和玩家选择。
 * [OUTPUT]: 返回当前委托、收集结果与结局进度。
 * [POS]: 剧情规则层。鼠标、触屏和键盘共用同一交付顺序。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
export const stops=[
  {clue:'A red ribbon! Look beside the snowman.',x:2.22,z:3.55},
  {clue:'Light Cinnamon Cottage. Check the steps.',x:-3.76,z:2.62,house:0},
  {clue:'My box is under the little pine beside the candy path.',x:-1.94,z:2.23},
  {clue:'Light Gumdrop Manor. Look by the tower.',x:4.14,z:2.64,house:2},
  {clue:'One last delivery! Check the snow beside the tracks.',x:-2.65,z:5.24}
]
export function delivery(homes){
  let count=0
  return {
    get count(){return count},
    get done(){return count===stops.length},
    get current(){return stops[count]},
    get ready(){return !this.done&&(this.current.house===undefined||homes[this.current.house].lit)},
    collect(i){
      if(i!==count||!this.ready)return false
      count++
      return true
    }
  }
}
