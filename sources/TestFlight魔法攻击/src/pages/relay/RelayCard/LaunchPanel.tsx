import { StartupLandmark } from "../../../app/startup/context"
import { VStack, HStack, Text, Spacer } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { RelayAddressField } from "./RelayAddressField"
import { PrimaryAction } from "./PrimaryAction"
import type { CardPager } from "./useCardPager"
import { PaperRule, PaperKicker } from "../../../PaperElements"
import { useTheme } from "../../../theme"
import { typography } from "../../../typography"
export const LaunchPanel = ({ model, pager, contentInset = 20, wide = false, width }: { width: number; model: RelayModel; pager: CardPager; contentInset?: number; wide?: boolean }): VirtualNode => {
 const theme = useTheme(), { hasPairing, busy } = model
 return <VStack alignment="leading" spacing={0} padding={{ horizontal: contentInset, vertical: wide ? 28 : 24 }}>
   <PaperKicker>YOUR NEXT DESTINATION</PaperKicker>
   <Text font={wide ? { name: "PingFangSC-Regular", size: 22 } : typography.headline} kerning={0.5} padding={{ top: 12, bottom: wide ? 28 : 24 }} accessibilityAddTraits="isHeader">准备好下一次测试</Text>
   <HStack spacing={8}><Text font={wide ? typography.body : typography.caption} foregroundStyle={theme.textSecondary}>中转地址</Text><Spacer />
     <Text font={typography.micro} foregroundStyle={theme.accent}>HTTP / HTTPS</Text>
   </HStack>
   <RelayAddressField source={model.address} wide={wide} busy={busy} /><StartupLandmark name="work"><PaperRule crease /></StartupLandmark>
   <Text font={wide ? typography.body : typography.caption} foregroundStyle={theme.textSecondary} padding={{ top: 16, bottom: 24 }}>
     {hasPairing ? "设备已配对，可以继续启动 TestFlight。" : "首次使用，先为当前设备建立配对。"}
   </Text>
   <LaunchAction model={model} pager={pager} width={width - contentInset * 2} />
 </VStack>
}

const LaunchAction = ({ model, pager, width }: { model: RelayModel; pager: CardPager; width: number }): VirtualNode => {
 const { hasPairing, busy, task, start, stopAction } = model
 const launching = task === "launch"
 const action = async (): Promise<void> => { if (launching) return stopAction(); if (!hasPairing) return pager.slideTo(1); await start() }
 return <PrimaryAction width={width} title={launching ? "停止启动" : hasPairing ? "启动 TestFlight" : "配对并继续"} action={action}
   disabled={busy && !launching} symbol={launching ? "stop.fill" : "arrow.up.right"} />
}
