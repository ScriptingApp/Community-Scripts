import { Button, Image, VStack, type CommonViewProps } from "scripting"
import { tr } from "../../localization"
import { DevicePairingCard, devicePairingCardRadius, devicePairingCopy } from "./DevicePairingCard"
import { pairingPrompt } from "./pairingPrompt"

const selectDuration = (duration: number | undefined) => duration
const dismiss = () => pairingPrompt.dispatchState(0)
const onChanged = (presented: boolean) => {
  if (!presented) pairingPrompt.dispatchState(undefined)
}

export const useDevicePairingToast = (): CommonViewProps["toast"] => {
  const duration = pairingPrompt.useSelector(selectDuration)
  const presented = duration !== undefined
  return {
    isPresented: presented,
    onChanged,
    position: "center",
    duration,
    backgroundColor: "clear",
    cornerRadius: devicePairingCardRadius,
    shadowRadius: 0,
    content: presented ? (
      <VStack frame={{ maxWidth: 320 }}>
        <DevicePairingCard
          presentation="toast"
          copy={{ ...devicePairingCopy(), description: tr("配对或导入后即可使用系统安装。") }}
          onPaired={dismiss}
          trailingAction={<Button buttonStyle="plain" accessibilityLabel={tr("关闭")} action={dismiss}>
            <Image systemName="xmark" font="subheadline" foregroundStyle="secondaryLabel"
              frame={{ width: 44, height: 44 }} contentShape="rect" accessibilityHidden />
          </Button>}
        />
      </VStack>
    ) : <VStack />,
  }
}
