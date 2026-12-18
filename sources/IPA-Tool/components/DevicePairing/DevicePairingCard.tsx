import { Button, HStack, Image, Menu, ProgressView, Text, TimerIntervalLabel, VStack, ZStack, type VirtualNode } from "scripting"
import type { ToastType } from "../Toast"
import { tr } from "../../localization"
import { usePairingConfig } from "./usePairingConfig"

const pairingGlass = UIGlass.regular().interactive(true)
const pairingPassiveGlass = UIGlass.regular().interactive(false)
const pairingAnimation = Animation.smooth({ duration: 0.25 })

export const devicePairingCardRadius = 20
const pairingSurfaceShape = { type: "rect", cornerRadius: devicePairingCardRadius, style: "continuous" } as const
const frostedPairingSurface = {
  glassEffect: { glass: pairingPassiveGlass, shape: pairingSurfaceShape },
  background: { style: "thinMaterial", shape: pairingSurfaceShape },
  clipShape: pairingSurfaceShape,
} as const

type DevicePairingCardProps = {
  showToast?: (type: ToastType, message: string) => void
  onPaired?: () => void
  trailingAction?: VirtualNode
  frostedBackdrop?: boolean
  copy: ReturnType<typeof devicePairingCopy>
}

export const devicePairingCopy = () => ({
  paired: tr("设备已配对"),
  unpaired: tr("设备尚未配对"),
  description: tr("配对资料仅保存在本机，不随 iCloud 备份。"),
  unsupported: tr("此设备不支持设备配对安装。"),
  processing: tr("正在处理配对"),
  importFile: tr("导入"),
  paste: tr("直接粘贴"),
  file: tr("文件导入"),
  exportConfig: tr("导出配置"),
  exportFile: tr("导出文件"),
  copyConfig: tr("直接复制"),
  removePairing: tr("删除配对"),
  directPairing: tr("配对"),
  cancel: tr("取消"),
  countdown: tr("配对剩余时间"),
  waiting: tr("设置 → 隐私与安全 → 开发者模式"),
  pairing: tr("正在完成设备配对…"),
  verifying: tr("正在验证新配对资料…"),
})

export const DevicePairingCard = ({ showToast, onPaired, trailingAction, frostedBackdrop, copy }: DevicePairingCardProps) => {
  const { paired, supported, operation, countdown, cancelable, pairDevice, importConfig, exportConfig,
    removePairing, cancelPairing } = usePairingConfig({ showToast, onPaired })
  const processing = operation !== "idle"

  const actionLabel = (title: string, icon: string, menu = false) => <HStack spacing={6}
    padding={{ horizontal: 10 }} frame={{ maxWidth: "infinity", minHeight: 44 }} contentShape="rect"
    foregroundStyle={supported ? "systemBlue" : "secondaryLabel"}
    glassEffect={{ glass: menu ? pairingPassiveGlass : pairingGlass, shape: "capsule" }}>
    <Image systemName={icon} font="subheadline" accessibilityHidden />
    <Text font="subheadline" fontWeight="medium" contentTransition="opacity"
      fixedSize={{ horizontal: false, vertical: true }}>{title}</Text>
    {menu ? <Image systemName="chevron.down" font="caption2" accessibilityHidden /> : null}
  </HStack>
  const descriptions = {
    idle: supported ? copy.description : copy.unsupported,
    processing: copy.processing,
    waiting: copy.waiting,
    pairing: copy.pairing,
    verifying: copy.verifying,
  }
  const countingDown = processing && !!countdown && !paired

  return (
    <VStack alignment="leading" spacing={12} padding={12} frame={{ maxWidth: "infinity", alignment: "leading" }}
      {...(frostedBackdrop ? frostedPairingSurface : undefined)}
      animation={{ value: `${paired}:${operation}`, animation: pairingAnimation }}>
      <HStack spacing={10} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <Image systemName={paired ? "checkmark.shield" : "iphone.radiowaves.left.and.right"}
          font="title3" foregroundStyle="systemBlue" frame={{ width: 28 }} accessibilityHidden
          contentTransition="symbolEffect" />
        <Text font="body" fontWeight="semibold" frame={{ maxWidth: "infinity", alignment: "leading" }}
          contentTransition="opacity" fixedSize={{ horizontal: false, vertical: true }}>
          {paired ? copy.paired : copy.unpaired}
        </Text>
        {!trailingAction || paired || processing ? <ZStack frame={{ minWidth: 44, minHeight: 44 }}>
          <Button buttonStyle="plain" role="destructive" accessibilityLabel={copy.removePairing}
            disabled={!paired || processing} allowsHitTesting={paired && !processing}
            accessibilityHidden={!paired || processing} opacity={paired && !processing ? 1 : 0}
            action={removePairing}>
            <Image systemName="trash" font="body" foregroundStyle="systemRed"
              frame={{ width: 44, height: 44 }} contentShape="rect" accessibilityHidden />
          </Button>
          <TimerIntervalLabel from={countdown?.from ?? new Date(0)} to={countdown?.to ?? new Date(0)}
            countsDown showsHours={false} monospacedDigit font="subheadline" fontWeight="medium"
            foregroundStyle="secondaryLabel" accessibilityLabel={copy.countdown}
            opacity={countingDown ? 1 : 0} accessibilityHidden={!countingDown} allowsHitTesting={false} />
          <ProgressView controlSize="small" accessibilityLabel={copy.processing}
            frame={{ width: 20, height: 20 }} opacity={processing && !countingDown ? 1 : 0}
            accessibilityHidden={!processing || countingDown} allowsHitTesting={false} />
        </ZStack> : null}
        {trailingAction}
      </HStack>
      {paired ? <Menu label={actionLabel(copy.exportConfig, "square.and.arrow.up", true)}
        accessibilityLabel={copy.exportConfig} menuIndicator="hidden" disabled={processing}
        frame={{ maxWidth: "infinity", minHeight: 44 }} transition={Transition.opacity()}>
        <Button title={copy.exportFile} systemImage="doc" action={() => exportConfig("file")} />
        <Button title={copy.copyConfig} systemImage="doc.on.doc" action={() => exportConfig("copy")} />
      </Menu>
        : <VStack spacing={12} frame={{ maxWidth: "infinity" }} transition={Transition.opacity()}>
          <ZStack alignment="topLeading" frame={{ maxWidth: "infinity", alignment: "leading" }}>
            {Object.entries(descriptions).map(([key, description]) => <Text key={key} font="caption"
              foregroundStyle="secondaryLabel" fixedSize={{ horizontal: false, vertical: true }}
              frame={{ maxWidth: "infinity", alignment: "leading" }}
              opacity={operation === key ? 1 : 0} accessibilityHidden={operation !== key}>
              {description}
            </Text>)}
          </ZStack>
          <ZStack frame={{ maxWidth: "infinity", minHeight: 44 }}>
            <HStack spacing={12} frame={{ maxWidth: "infinity" }} opacity={processing ? 0 : 1}
              allowsHitTesting={!processing} accessibilityHidden={processing}>
              <Button
                buttonStyle="plain" disabled={!supported || processing}
                accessibilityLabel={copy.directPairing} action={pairDevice} frame={{ maxWidth: "infinity" }}>
                {actionLabel(copy.directPairing, "link")}
              </Button>
              <Menu label={actionLabel(copy.importFile, "square.and.arrow.down", true)}
                accessibilityLabel={copy.importFile} menuIndicator="hidden"
                disabled={!supported || processing} frame={{ maxWidth: "infinity" }}>
                <Button title={copy.paste} systemImage="doc.on.clipboard" action={() => importConfig("paste")} />
                <Button title={copy.file} systemImage="doc" action={() => importConfig("file")} />
              </Menu>
            </HStack>
            <Button title={copy.cancel} buttonStyle="borderless"
              frame={{ maxWidth: "infinity", minHeight: 44 }}
              opacity={cancelable ? 1 : 0} allowsHitTesting={cancelable} disabled={!cancelable}
              accessibilityHidden={!cancelable}
              action={cancelPairing} />
          </ZStack>
        </VStack>}
    </VStack>
  )
}
