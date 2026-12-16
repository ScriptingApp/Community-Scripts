import { CustomShape, Path2D, ZStack } from "scripting"
import type { Color, Point, Rect, VirtualNode } from "scripting"
import { dockIconSelectionAnimation, selectionDockAnimation } from "../../motion"
import { useTheme } from "../../theme"
import { createStateSource, type StateSource } from "../../shared/EventBus"
import { useBusState } from "../../hooks/useBusState"

type Stroke = Point[]
type Drawing = Stroke[]
const stroke = (values: number[][]): Stroke => values.map(([x,y]) => ({x,y}))
const resample = (vertices: Stroke): Stroke => {
 const lengths = [0]
 for (let i=1;i<vertices.length;i++) lengths[i]=lengths[i-1]+Math.hypot(vertices[i].x-vertices[i-1].x,vertices[i].y-vertices[i-1].y)
 return Array.from({length:25},(_,i)=>{
   const distance=lengths[lengths.length-1]*i/24
   let j=1
   while(j<lengths.length-1&&lengths[j]<distance)j++
   const span=lengths[j]-lengths[j-1],t=span?(distance-lengths[j-1])/span:0,a=vertices[j-1],b=vertices[j]
   return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
 })
}
const arc = (cx:number,cy:number,r:number,start:number,end:number):Stroke => Array.from({length:25},(_,i)=>({x:cx+r*Math.cos(start+(end-start)*i/24),y:cy+r*Math.sin(start+(end-start)*i/24)}))
const relay:Drawing=[resample(stroke([[4,7],[20,7],[16,3]])),resample(stroke([[20,17],[4,17],[8,21]])),resample(stroke([[4,7],[4,7]]))]
// 返回用折返弧线，与中转双箭头区分；24pt 网格与同组图标保持相同线重。
const back:Drawing=[resample(stroke([[9,4],[4,9],[9,14]])),resample([{x:4,y:9},...arc(15,14,5,-Math.PI/2,Math.PI/2),{x:8,y:19}]),resample(stroke([[4,9],[4,9]]))]
const refresh:Drawing=[resample([...arc(12,12,8,0,Math.PI*1.75),{x:20,y:9}]),resample(stroke([[20,3],[20,9],[14,9]])),resample(stroke([[20,9],[20,9]]))]
const person:Drawing=[arc(12,7,4,0,Math.PI*2),resample(stroke([[4,21],[4,18],[6,14],[9,13],[15,13],[18,14],[20,18],[20,21]])),resample(stroke([[4,21],[20,21]]))]
// 两态保持相同的圆圈和勾：空心表示可全选，实心表示已有选择、可反选。
const selectionCircle=arc(12,12,8.5,-Math.PI/2,Math.PI*1.5)
const checkmark=resample(stroke([[7.5,12],[10.5,15.5],[16.5,8.5]]))
const selectionAll:Drawing=[selectionCircle,checkmark]
const selectionFill=(value:number,rect:Rect):Path2D=>new Path2D(path=>{
 const radius=8.5*Math.max(0,Math.min(1,value))
 path.addEllipse({x:rect.x+(12-radius)/24*rect.width,y:rect.y+(12-radius)/24*rect.height,width:radius/12*rect.width,height:radius/12*rect.height})
})
const trash:Drawing=[resample(stroke([[5,6],[6,21],[18,21],[19,6],[5,6],[3,6],[21,6]])),resample(stroke([[9,6],[9,3],[15,3],[15,6]])),resample(stroke([[10,10],[10,17],[10,10],[14,10],[14,17]]))]
const morph = (from:Drawing,to:Drawing) => (value:number,rect:Rect):Path2D => new Path2D(path=>{
 const t=Math.max(0,Math.min(1,value))
 from.forEach((line,k)=>path.addLines(line.map((p,i)=>({x:rect.x+(p.x+(to[k][i].x-p.x)*t)/24*rect.width,y:rect.y+(p.y+(to[k][i].y-p.y)*t)/24*rect.height}))))
})
const outlines={leading:morph(relay,back),inserted:morph(refresh,refresh),select:morph(selectionAll,selectionAll),trailing:morph(person,trash)}
const strokes={leading:relay.map((line,i)=>morph([line],[back[i]])),trailing:person.map((line,i)=>morph([line],[trash[i]]))}
const idlePlayback=createStateSource(false)
const direct=(change:()=>void):void=>change()
// 编辑路径函数固定、原生插值；选页播放由图标叶子独立消费，不引入 JS 帧循环。
export const DockSymbol = ({kind,editing,color,selected=false,playback}:{kind:keyof typeof outlines;editing:boolean;color:Color;selected?:boolean;playback?:StateSource<boolean>}):VirtualNode => {
 if(kind==="leading"||kind==="trailing")return <NavigationGlyph kind={kind} editing={editing} color={color} playback={playback??idlePlayback}/>
 const value=kind==="select"?(editing&&selected?1:0):(editing?1:0)
 const animation={animation:selectionDockAnimation(),value:kind==="select"?selected:editing}
 const outline=<CustomShape value={value} path={outlines[kind]} fill="clear" frame={{width:22,height:22}}
   stroke={{shapeStyle:color,strokeStyle:{lineWidth:1.6,lineCap:"round",lineJoin:"round"}}}
   animation={animation} accessibilityHidden allowsHitTesting={false}/>
 return kind==="select"?<ZStack frame={{width:22,height:22}} accessibilityHidden allowsHitTesting={false}>
   <CustomShape value={value} path={selectionFill} fill={color} animation={animation}/>
   {outline}
   <FilledSelectionCheck selected={!!value}/>
 </ZStack>:outline
}
// 图标叶子消费一次选页脉冲；两种颜色保持同一时机，父级卡片／工作区不参与。
// 分笔画做相对运动：双箭头错动，人像头与肩部反向蓄力，而非整枚图标放大。
const NavigationGlyph=({kind,editing,color,playback}:{kind:"leading"|"trailing";editing:boolean;color:Color;playback:StateSource<boolean>}):VirtualNode=>{
 const anticipating=useBusState(playback,direct)&&!editing
 const poses=kind==="leading"
   ? [{x:3.5,y:1,sx:.82,sy:.94,r:-20},{x:-3.5,y:-1,sx:.82,sy:.94,r:-20},{x:0,y:0,sx:1,sy:1,r:0}]
   : [{x:1.5,y:-1.8,sx:.9,sy:1.1,r:16},{x:0,y:1.1,sx:1.12,sy:.86,r:0},{x:0,y:1.1,sx:1.12,sy:.86,r:0}]
 return <ZStack frame={{width:22,height:22}} accessibilityHidden allowsHitTesting={false}>
   {strokes[kind].map((path,i)=><ZStack key={i} frame={{width:22,height:22}}
     offset={{x:anticipating?poses[i].x:0,y:anticipating?poses[i].y:0}}
     scaleEffect={{x:anticipating?poses[i].sx:1,y:anticipating?poses[i].sy:1}}
     rotationEffect={{degrees:anticipating?poses[i].r:0,anchor:"center"}}
     animation={{animation:dockIconSelectionAnimation(anticipating),value:anticipating}}>
     <CustomShape value={editing?1:0} path={path} fill="clear" frame={{width:22,height:22}}
       stroke={{shapeStyle:color,strokeStyle:{lineWidth:1.6,lineCap:"round",lineJoin:"round"}}}
       animation={{animation:selectionDockAnimation(),value:editing}}/>
   </ZStack>)}
 </ZStack>
}
// 反白勾只消费图标自己的状态和主题，不新增 bus 订阅。
const selectionCheck=morph([checkmark],[checkmark])
const FilledSelectionCheck=({selected}:{selected:boolean}):VirtualNode=>{
 const theme=useTheme()
 return <CustomShape value={0} path={selectionCheck} fill="clear" opacity={selected?1:0}
   stroke={{shapeStyle:theme.actionPrimaryForeground,strokeStyle:{lineWidth:1.6,lineCap:"round",lineJoin:"round"}}}
   animation={{animation:selectionDockAnimation(),value:selected}} accessibilityHidden allowsHitTesting={false}/>
}
