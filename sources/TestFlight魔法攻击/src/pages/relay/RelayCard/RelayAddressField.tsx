import { HStack, Image, TextField } from "scripting"
import type { VirtualNode } from "scripting"
import { DEFAULT_ROOT, type RelayAddress } from "../../../relay/address"
import { useBusState } from "../../../hooks/useBusState"
import { useTheme } from "../../../theme"

// 每字符输入只提交当前叶组件，任务模型和相邻面板不消费地址值。
export const RelayAddressField = ({ source, wide, busy }: { source: RelayAddress; wide: boolean; busy: boolean }): VirtualNode => {
 const value = useBusState(source), theme = useTheme()
 return <HStack spacing={9} frame={{ height: 46 }} padding={{ top: 4 }}>
   <Image systemName="link" font={13} foregroundStyle={theme.iconSecondary} accessibilityHidden />
   <TextField title={DEFAULT_ROOT} value={value} onChanged={source.set} font={{ name: "Menlo-Regular", size: wide ? 12 : 11 }} foregroundStyle={theme.textPrimary}
     textFieldStyle="plain" textInputAutocapitalization="never" autocorrectionDisabled keyboardType="URL" disabled={busy} accessibilityLabel="中转服务地址" />
 </HStack>
}
