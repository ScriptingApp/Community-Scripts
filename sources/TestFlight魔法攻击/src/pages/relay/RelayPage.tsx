import type { PreparationController } from "../../app/preparation/controller"
import { ScrollView, VStack, useEffect } from "scripting"
import type { VirtualNode } from "scripting"
import { useRelay, type RelayModel } from "./useRelay"
import { useEntrance } from "../../hooks/useEntrance"
import { useStableAction } from "../../hooks/useStableAction"
import type { WorkspaceNavigation } from "../../app/navigation/workspaceRoute"
import { IPhoneLayout } from "./layouts/iPhoneLayout"
import { IPadLayout } from "./layouts/iPadLayout"

type Props = { width: number; wide: boolean; initialPage: number; navigation?: WorkspaceNavigation; preparation?: PreparationController }
export const RelayPage = ({ model, width, wide, initialPage, navigation }: Props & { model: RelayModel }): VirtualNode => {
  const appeared = useEntrance()
  const layout = <VStack spacing={0} frame={{ width, ...(wide ? { maxHeight: Infinity } : {}) }}
    opacity={appeared ? 1 : 0} offset={{ x: 0, y: appeared ? 0 : 7 }}
    animation={{ animation: Animation.smooth({ duration: 0.4, extraBounce: 0 }), value: appeared }}>
    {wide ? <IPadLayout model={model} width={width} initialPage={initialPage} navigation={navigation} />
      : <IPhoneLayout model={model} width={width} initialPage={initialPage} bottomPadding={27} />}
  </VStack>
  if (wide) return layout
  return <ScrollView frame={{ maxWidth: Infinity, maxHeight: Infinity }} clipped>
    <VStack spacing={0} frame={{ maxWidth: Infinity }}>{layout}</VStack>
  </ScrollView>
}

// 唯一中转任务宿主常驻；业务更新不再从工作区根部流向账号页。
export const LiveRelayPage = ({ bindClose, preparation, ...props }: Props & { bindClose: (close: RelayModel["close"]) => () => void }): VirtualNode => {
  const model = useRelay(preparation)
  const close = useStableAction(model.close)
  useEffect(() => bindClose(close), [bindClose, close])
  return <RelayPage {...props} model={model} />
}
