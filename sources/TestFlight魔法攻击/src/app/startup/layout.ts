import type { CanvasSize, Rect } from "scripting"
import type { StartupLandmarkName } from "./controller"
export type PaperTarget = { start: { x: number; y: number }; end: { x: number; y: number } }

// Read current landmarks in the WebView's coordinate space. Geometry snapshots
// do not invalidate the home tree or depend on download byte notifications.
export const startupTargets = (landmarks: Map<StartupLandmarkName, Rect>, origin: {x:number;y:number}, size: CanvasSize): {destination:Rect;targets:[PaperTarget,PaperTarget]} => {
  const {width:w}=size, wide=w>=760
  const relative=(rect:Rect):Rect=>({...rect,x:rect.x-origin.x,y:rect.y-origin.y})
  const edge=(rect:Rect):PaperTarget=>rect.width>rect.height
    ?{start:{x:rect.x,y:rect.y+rect.height/2},end:{x:rect.x+rect.width,y:rect.y+rect.height/2}}
    :{start:{x:rect.x+rect.width/2,y:rect.y},end:{x:rect.x+rect.width/2,y:rect.y+rect.height}}
  const anchor=landmarks.get("brand")
  const names=wide?["sidebar","work"] as const:["header","section"] as const
  return {destination:anchor?relative(anchor):{x:wide?40:24,y:wide?100:125,width:wide?150:112,height:wide?107.142857:80},
    targets:names.map((name,i)=>{const rect=landmarks.get(name);return edge(rect?relative(rect):{x:24,y:i?318:110,width:w-48,height:1})}) as [PaperTarget,PaperTarget]}
}

// Startup-only metrics. The home wordmark and home layout keep their own sizes.
export const startupLayout = ({width, height}: CanvasSize): {start: Rect; readout: {width: number; y: number; thickness: number; gap: number; font: number; percentFont: number}} => {
  const wide=width>=760
  const wordWidth=Math.min(wide?390:208,width-(wide?128:64),height*.5)
  const wordHeight=wordWidth*80/112
  const gap=wide?18:16, font=wide?16:14, thickness=wide?3:2
  const wordGap=wide?8:4
  const groupHeight=wordHeight+wordGap+thickness+gap+font
  const start={x:(width-wordWidth)/2,y:Math.max(24,Math.min(height*.48-groupHeight/2,height-groupHeight-32)),width:wordWidth,height:wordHeight}
  return {start,readout:{width:Math.min(wide?420:232,width-80),y:start.y+wordHeight+wordGap,thickness,gap,font,percentFont:wide?15:13}}
}
