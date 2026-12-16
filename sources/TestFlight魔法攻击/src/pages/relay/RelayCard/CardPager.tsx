import { ZStack, VStack, GeometryReader, useState } from "scripting"
import type { VirtualNode } from "scripting"
import type { CardPager as PagerState } from "./useCardPager"
import type { RelayModel } from "../useRelay"
import { isImportVisible } from "../../../relay/task"
import { LaunchPanel } from "./LaunchPanel"
import { PairingPanel } from "./PairingPanel"
import { ReportHeight } from "../../../layouts/ReportHeight"

export const CardPager = ({ model, pager, panelPadding = 20, width, wide = false }: { width: number; model: RelayModel; pager: PagerState; panelPadding?: number; wide?: boolean }): VirtualNode => {
  const pairing = pager.progress >= 0.5
  const [launchHeight, setLaunchHeight] = useState<number | undefined>(undefined)
  const [pairingNaturalHeight, setPairingNaturalHeight] = useState<number | undefined>(undefined)
  const [importHeight, setImportHeight] = useState(0)
  const importVisible = isImportVisible(model.hasPairing, model.task)
  // 测量稳定展开时的内容高度；任务变化时，目标高度与导入按钮透明度
  // 在同一次渲染和动画事务中计算。
  const pairingHeight = pairingNaturalHeight === undefined ? undefined :
    Math.max(0, pairingNaturalHeight - (importVisible ? 0 : importHeight))
  // 两页各自保留自然高度，仅视口调整高度。
  // 页顶保持锚定，页脚跟随视口底部移动。
  return <ZStack alignment="top" frame={{ maxWidth: Infinity, height: pairing ? pairingHeight : launchHeight, alignment: "top" }} clipped>
    <VStack spacing={0} opacity={1 - pager.progress} offset={{ x: -24 * pager.progress, y: 0 }}
      accessibilityHidden={pairing} allowsHitTesting={!pairing} frame={{ maxWidth: Infinity, alignment: "top" }}
      fixedSize={{ horizontal: false, vertical: true }}
      background={<GeometryReader>{g => <ReportHeight height={g.size.height} onHeight={setLaunchHeight} />}</GeometryReader>}>
      <LaunchPanel width={width} model={model} pager={pager} contentInset={panelPadding} wide={wide} />
    </VStack>
    <VStack spacing={0} opacity={pager.progress} offset={{ x: 24 * (1 - pager.progress), y: 0 }}
      accessibilityHidden={!pairing} allowsHitTesting={pairing} frame={{ maxWidth: Infinity, alignment: "top" }}
      fixedSize={{ horizontal: false, vertical: true }}>
      <PairingPanel width={width} model={model} height={pairingHeight} contentInset={panelPadding} wide={wide}
        onNaturalHeight={setPairingNaturalHeight} onImportHeight={setImportHeight} />
    </VStack>
  </ZStack>
}
