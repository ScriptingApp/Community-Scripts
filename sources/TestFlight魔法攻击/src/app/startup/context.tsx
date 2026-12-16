import { createContext, useContext, GeometryReader, Rectangle, VStack, useEffect, useState } from "scripting"
import type { VirtualNode } from "scripting"
import { useBusState } from "../../hooks/useBusState"
import type { StartupController, StartupLandmarkName } from "./controller"

export const StartupContext = createContext<StartupController | undefined>()
export const directStartupCommit = (change: () => void): void => change()
export const useStartup = (): StartupController | undefined => useContext(StartupContext)
// 只记录几何，无 setState、无页面失效；隐藏的首页也正常布局。
export const StartupLandmark = ({ name, children }: { name: StartupLandmarkName; children: VirtualNode }): VirtualNode => {
  const controller = useStartup()
  if (!controller) return children
  return <VStack spacing={0} background={<GeometryReader coordinateSpaces={["global"]}>{g => {
    controller.landmarks.set(name, g.frame("global"))
    return <Rectangle fill="clear" allowsHitTesting={false}/>
  }}</GeometryReader>}>{children}</VStack>
}
// 只消费粗粒度阶段，children 保持原节点；下载事件不会经过首页。
type RevealPart = "chrome" | "subtitle" | "connection" | "controls" | "content" | "details" | "footer" | "navigation" | "heading" | "intro" | "sidebarNavigation" | "sidebarFooter"
// Web E's 1.32s timeline: ordinary regions begin at 10–30%, card at 57%,
// sidebar navigation at 65%, brand caption at 72%. All overlap title travel.
const revealTiming: Record<RevealPart,readonly [number,number]> = {
  chrome:[132,818], subtitle:[950,370], connection:[264,818], controls:[752,528],
  content:[752,528], details:[396,818], footer:[396,818], navigation:[396,818],
  heading:[264,818], intro:[231,818], sidebarNavigation:[858,462], sidebarFooter:[297,818],
}
export const StartupReveal = ({ children, part = "chrome" }: { children: VirtualNode; part?: RevealPart }): VirtualNode => {
  const controller = useStartup()
  return controller ? <Reveal controller={controller} part={part}>{children}</Reveal> : children
}
const Reveal = ({ controller, children, part }: { controller: StartupController; children: VirtualNode; part: RevealPart }): VirtualNode => {
  const phase = useBusState(controller.phase, directStartupCommit)
  const handoffStarted = useBusState(controller.handoffStarted, directStartupCommit)
  // Cached startup and regions mounted after entry never replay the reveal.
  const [revealed,setRevealed] = useState(()=>phase==="ready")
  const [delay,duration]=revealTiming[part]
  const entering = handoffStarted && (phase==="handoff" || phase==="ready")
  useEffect(()=>{
    if(!entering){setRevealed(false);return}
    let alive=true
    const timer=setTimeout(()=>Thread.runInMain(()=>{if(alive)setRevealed(true)}),controller.reducedMotion ? 0 : Math.max(0,delay-(Date.now()-(controller.handoffAt ?? Date.now()))))
    return ()=>{alive=false;clearTimeout(timer)}
  },[entering,controller,delay])
  const ready = phase === "ready", show = (ready && !handoffStarted) || (controller.reducedMotion ? entering : revealed)
  return <VStack spacing={0} opacity={show ? 1 : 0} allowsHitTesting={ready && show} accessibilityHidden={!ready || !show}
    offset={{x:0,y:show || controller.reducedMotion ? 0 : part === "navigation" ? 14 : 13}}
    animation={{ animation: Animation.smooth({duration:controller.reducedMotion ? 0.18 : duration/1000,extraBounce:0}), value: show }}>{children}</VStack>
}
