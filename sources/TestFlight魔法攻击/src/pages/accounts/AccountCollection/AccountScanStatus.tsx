import { Button, GeometryReader, HStack, Image, ProgressView, Rectangle, Text, VStack, ZStack, useEffect, useState } from "scripting"
import type { ShapeStyle, VirtualNode } from "scripting"
import type { AccountsModel } from "../../../accounts/accountStore"
import { selectStateSource } from "../../../shared/EventBus"
import { useBusState } from "../../../hooks/useBusState"
import type { AccountSelection } from "../selection/controller"
import { useTheme } from "../../../theme"
import { scheduleUI } from "../../../hooks/scheduleUI"

// 两种布局共用扫描状态；忙碌不传播给集合、卡片和页面宿主。
export const AccountScanControl = ({ model, selection, wide, initial = false }: { model: AccountsModel; selection: AccountSelection; wide: boolean; initial?: boolean }): VirtualNode => {
  const theme = useTheme(), busy = useBusState(selection.busy)
  const [source] = useState(() => selectStateSource(model.list, state => state.loading))
  const loading = useBusState(source)
  const indicator = <HStack spacing={6} frame={{ minWidth: 88, minHeight: 44 }} foregroundStyle={theme.textAccent}>
    {loading ? initial ? null : <ProgressView frame={{ width: 14, height: 14 }} /> : <Image systemName="arrow.clockwise" font={13} accessibilityHidden />}
    <Text font={{ name: "PingFangSC-Regular", size: 12 }} contentTransition="opacity">{loading ? "正在读取" : "刷新账号"}</Text>
  </HStack>
  return wide ? <Button action={() => { void model.load() }} disabled={loading || busy} buttonStyle="plain"
    accessibilityLabel={loading ? "正在读取账号" : "刷新账号，扫描中转永久存储"}>{indicator}</Button>
    : <HStack frame={{ width: 88, height: 44 }} opacity={loading ? 1 : 0} allowsHitTesting={false}
      accessibilityHidden={!loading} accessibilityLabel="正在读取账号">{indicator}</HStack>
}

export const AccountScanPlaceholder = (): VirtualNode => {
  const theme = useTheme()
  return <VStack alignment="leading" spacing={17} frame={{ maxWidth: Infinity }}>
    <Text font={{ name: "SongtiSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary}>从中转读取已保存的商店账号</Text>
    <GeometryReader frame={{ height: 1 }}>{g => <ScanThread width={g.size.width} />}</GeometryReader>
  </VStack>
}
const ScanThread = ({ width }: { width: number }): VirtualNode => {
  const theme = useTheme(), [moving, setMoving] = useState(false)
  useEffect(() => { const task = scheduleUI(() => setMoving(true)); return () => clearTimeout(task) }, [])
  const glow: ShapeStyle = { stops: [
    { color: "clear", location: 0 },
    { color: theme.textAccent, location: 0.4 },
    { color: theme.textAccent, location: 0.6 },
    { color: "clear", location: 1 },
  ], startPoint: "leading" as const, endPoint: "trailing" as const }
  return <ZStack alignment="leading" frame={{ width, height: 11 }} clipped allowsHitTesting={false} accessibilityHidden>
    <Rectangle fill={theme.border} frame={{ height: 1 }} />
    {/* 两段相距一个视口，共用原生位移；边缘接续，避免离场后空等下一轮。 */}
    <ZStack alignment="leading" frame={{ width, height: 11 }}
      offset={{ x: moving ? width : 0, y: 0 }}
      animation={{ animation: Animation.linear(2.15).repeatForever(false), value: moving }}>
      {[0, -width].map(x => <ZStack key={x} frame={{ width: width * 0.55, height: 11 }} offset={{ x, y: 0 }}>
        <Rectangle fill={glow} frame={{ height: 3 }} opacity={0.25} blur={{ radius: 3, opaque: false }} />
        <Rectangle fill={glow} frame={{ height: 1 }} opacity={0.65} />
      </ZStack>)}
    </ZStack>
  </ZStack>
}
