import { Button, GeometryReader, Text, VStack, ZStack, useEffect, useRef, useState } from "scripting"
import type { VirtualNode } from "scripting"
import { PageBackground } from "../chrome/PageBackground"
import { useBusState } from "../../hooks/useBusState"
import { scheduleUI } from "../../hooks/scheduleUI"
import { useTheme } from "../../theme"
import { useStartup, directStartupCommit } from "./context"
import type { StartupController } from "./controller"
import { StartupWeb } from "./StartupWeb"
import { startupLayout } from "./layout"

export const StartupLayer = (): VirtualNode | null => {
  const controller = useStartup()
  return controller ? <StartupHost controller={controller}/> : null
}
// The WebView is transparent before its first painted frame. Keep the home
// artwork covered until Web starts the handoff, then let regions show through.
const StartupUnderlay = ({controller}:{controller:StartupController}):VirtualNode|null => {
  const handingOff = useBusState(controller.handoffStarted,directStartupCommit)
  return handingOff ? null : <PageBackground/>
}
const StartupHost = ({controller}:{controller:StartupController}):VirtualNode|null => {
  const phase = useBusState(controller.phase,directStartupCommit)
  const [cleared,setCleared] = useState(false)
  const hadScene=useRef(false)
  if(phase==="checking")hadScene.current=false
  else if(phase!=="ready")hadScene.current=true
  useEffect(()=>{
    if(phase!=="ready") { setCleared(false); return }
    // Restore the native wordmark first; remove the matching WebView next turn.
    const task=scheduleUI(()=>setCleared(true))
    return ()=>clearTimeout(task)
  },[phase])
  if (phase === "ready" && (!hadScene.current || cleared)) return null
  return phase === "checking" ? <ZStack ignoresSafeArea bottomBarVisibility="hidden" background={<PageBackground/>} frame={{maxWidth:Infinity,maxHeight:Infinity}}/> : <StartupScene controller={controller}/>
}

// 下载和 native 交接均只更新这个独立展示分支；首页标题与线条提供真实落点。
export const StartupScene = ({controller}:{controller:StartupController}):VirtualNode => {
  const theme = useTheme()
  // Renderer recovery belongs to this presentation leaf. It never restarts
  // or overwrites the independently running image download.
  const [renderer,setRenderer]=useState({attempt:0,error:""})
  const recovery=useRef<{alive:boolean;timer?:ReturnType<typeof setTimeout>}>({alive:true})
  useEffect(()=>()=>{recovery.current.alive=false;clearTimeout(recovery.current.timer)},[])
  const retryRenderer=():void=>{
    clearTimeout(recovery.current.timer)
    recovery.current.timer=scheduleUI(()=>{if(recovery.current.alive)setRenderer(current=>({attempt:current.attempt+1,error:""}))})
  }
  // Opacity on toolbar content leaves the native bar's boundary visible on
  // iPhone. Hide the bar itself while this scene owns the foreground.
  return <GeometryReader coordinateSpaces={["global"]} ignoresSafeArea bottomBarVisibility="hidden">{g=>{
    const {width:w,height:h}=g.size, root=g.frame("global")
    const {readout}=startupLayout(g.size)
    const readoutWidth = Math.min(320,w-80)
    const readoutY = readout.y
    return <ZStack alignment="topLeading" frame={{width:w,height:h}} ignoresSafeArea contentShape="rect" accessibilityAddTraits="isModal" background={<StartupUnderlay controller={controller}/> }>
      <StartupWeb key={renderer.attempt ? `startup-retry-${renderer.attempt}` : undefined} controller={controller} onError={error=>setRenderer(current=>({...current,error}))} width={w} height={h} origin={{x:root.x,y:root.y}}
        dark={String(theme.background).toLowerCase() === "#26231f"}
        paperColor={String(theme.background)} border={String(theme.border)} textPrimary={String(theme.textPrimary)} accent={String(theme.accent)}
        textSecondary={String(theme.textSecondary)}/>
      {renderer.error?<VStack spacing={0} frame={{width:readoutWidth,height:220,alignment:"topLeading"}}
        offset={{x:(w-readoutWidth)/2,y:readoutY}}>
        <StartupFailure width={readoutWidth} rendererError={renderer.error} retryRenderer={retryRenderer}/>
      </VStack>:null}
    </ZStack>
  }}</GeometryReader>
}
const StartupFailure=({width,rendererError,retryRenderer}:{width:number;rendererError:string;retryRenderer:()=>void}):VirtualNode=>{
  const theme=useTheme()
  return <VStack alignment="leading" spacing={16}>
    <Text font={14} foregroundStyle={theme.textPrimary}>启动动画未能载入</Text>
    <Text font={12} foregroundStyle={theme.textSecondary} lineSpacing={4} lineLimit={3} textSelection>{rendererError}</Text>
    <Button action={retryRenderer} buttonStyle="plain" frame={{width,height:46}} background={theme.actionPrimaryBackground} foregroundStyle={theme.actionPrimaryForeground} clipShape={{type:"capsule",style:"continuous"}}><Text font={13} frame={{width,height:46}}>重试</Text></Button>
  </VStack>
}
