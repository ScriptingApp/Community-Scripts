import { PathShape, ZStack } from "scripting"
import type { Color, VirtualNode } from "scripting"
import { readGlyphPaths } from "./paths"
import { useTheme } from "../../theme"
import { useBusState } from "../../hooks/useBusState"
import { directStartupCommit, useStartup } from "./context"
import type { StartupController } from "./controller"

export const wordmarkSize = (wide: boolean): { width: number; height: number } => wide ? { width: 150, height: 107.142857 } : { width: 112, height: 80 }
// 首页与启动共用完整轮廓；首页不再准备旧版逐笔书写的遮罩。
export const RelayWordmark = ({ width = 112, ink, accent }: { width?: number; ink?: Color; accent?: Color }): VirtualNode => {
  const theme = useTheme(), scale = width / 112, height = width * 80 / 112
  return <ZStack frame={{ width, height }} accessibilityLabel="Relay" accessibilityAddTraits="isHeader">
    {readGlyphPaths().map((glyph, i) => <PathShape key={String(i)} path={glyph.outline.applying({ a: scale, b: 0, c: 0, d: scale, tx: 0, ty: 0 })}
      fill={i === 5 ? accent ?? theme.accent : ink ?? theme.textPrimary} frame={{ width, height }}/>)}
  </ZStack>
}

// Only this leaf consumes the phase; transparent paths retain the home geometry.
export const StartupWordmark = ({width}:{width:number}):VirtualNode => {
  const controller=useStartup()
  return controller ? <HomeWordmark width={width} controller={controller}/> : <RelayWordmark width={width}/>
}
const HomeWordmark = ({width,controller}:{width:number;controller:StartupController}):VirtualNode => {
  const phase=useBusState(controller.phase,directStartupCommit)
  const hidden=phase!=="ready"
  return <RelayWordmark width={width} ink={hidden?"clear":undefined} accent={hidden?"clear":undefined}/>
}
