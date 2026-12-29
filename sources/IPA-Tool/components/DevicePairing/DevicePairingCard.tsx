import {
  Button, Capsule, Divider, EnvironmentValuesReader, GeometryReader, HStack, Image, Menu, ProgressView, Rectangle, Text,
  TimerIntervalLabel, VStack, ZStack, useEffect, useState, type CommonViewProps, type VirtualNode,
} from "scripting"
import type { ToastType } from "../Toast"
import { tr } from "../../localization"
import type { PairingKind } from "../../services/rsd"
import { usePairingConfig } from "./usePairingConfig"

const pairingPassiveGlass = UIGlass.regular().interactive(false)
const pairingActionGlass = { glass: pairingPassiveGlass, shape: "capsule" } as const
const pairingAnimation = Animation.smooth({ duration: 0.25 })
const fillWidth = { maxWidth: "infinity" } as const
const leadingWidth = { ...fillWidth, alignment: "leading" } as const
const trailingWidth = { ...fillWidth, alignment: "trailing" } as const
const touchFrame = { minWidth: 44, minHeight: 44 } as const
const actionSpacing = 8
const actionColumnFrame = { ...touchFrame, minWidth: 88 } as const
const actionLabelLayout = {
  spacing: 5,
  padding: { horizontal: 10, vertical: 3 },
  frame: actionColumnFrame,
  fixedSize: { horizontal: true, vertical: false },
} as const
const actionIconFrame = { width: 16 }
const actionTextStyle = { font: "subheadline", fontWeight: "medium" } as const
const cardTextLayout = { frame: leadingWidth, fixedSize: { horizontal: false, vertical: true } } as const
const titleStyle = { font: "headline", fontWeight: "semibold" } as const
const descriptionStyle = { font: "footnote", foregroundStyle: "secondaryLabel" } as const
const compactCardWidth = 290
const deleteInk = { light: "#9C262C", dark: "#FFA5AB" } as const
const noDeadline = new Date(0)

export const devicePairingCardRadius = 20
const pairingSurfaceShape = { type: "rect", cornerRadius: devicePairingCardRadius, style: "continuous" } as const
const frostedPairingSurface = {
  glassEffect: { glass: pairingPassiveGlass, shape: pairingSurfaceShape },
  clipShape: pairingSurfaceShape,
} as const
const frostedPairingBackground = { style: "thinMaterial", shape: pairingSurfaceShape } as const

type DevicePairingCardProps = {
  showToast?: (type: ToastType, message: string) => void
  onPaired?: () => void
  trailingAction?: VirtualNode
  presentation: "settings" | "toast"
  copy: ReturnType<typeof devicePairingCopy>
}

export const devicePairingCopy = () => ({
  paired: tr("设备已配对"),
  unpaired: tr("设备尚未配对"),
  description: tr("配对资料仅保存在本机，不随 iCloud 备份。"),
  routing: tr("直连优先 · VPN 回环备援"),
  unsupported: tr("此设备不支持设备配对安装。"),
  processing: tr("正在处理配对"),
  importFile: tr("导入"),
  paste: tr("直接粘贴"),
  file: tr("文件导入"),
  importClassic: tr("导入 Classic"),
  local: tr("本机"),
  classic: tr("Classic 直连"),
  exportAction: tr("导出"),
  exportConfig: tr("导出本机配对"),
  exportClassic: tr("导出 Classic"),
  exportFile: tr("导出文件"),
  copyConfig: tr("直接复制"),
  removeAction: tr("删除"),
  removeClassic: tr("删除 Classic 配对"),
  removeRemote: tr("删除本机配对"),
  activeConnection: tr("当前连接"),
  directPairing: tr("配对"),
  cancel: tr("取消"),
  countdown: tr("配对剩余时间"),
  waiting: tr("设置 → 隐私与安全 → 开发者模式"),
  pairing: tr("正在完成设备配对…"),
  verifying: tr("正在验证新配对资料…"),
})

function PairingLayoutWidth({ narrow, onChange }: { narrow: boolean; onChange: (narrow: boolean) => void }) {
  useEffect(() => onChange(narrow), [narrow, onChange])
  return <Rectangle fill="clear" />
}

const pairingTextSlot = (labels: Record<string, string>, selected: string | undefined,
  style: Pick<CommonViewProps, "font" | "fontWeight" | "foregroundStyle">) => (
  <ZStack alignment="topLeading" frame={leadingWidth}>
    {Object.entries(labels).map(([key, text]) => (
      <Text key={key} {...cardTextLayout} {...style} opacity={selected === key ? 1 : 0}
        accessibilityHidden={selected !== key} allowsHitTesting={false}>{text}</Text>
    ))}
  </ZStack>
)

const measureActionLabel = (titles: readonly string[], icon: string) => (
  <HStack {...actionLabelLayout}>
    <Image systemName={icon} font="subheadline" frame={actionIconFrame} />
    <ZStack>{titles.map(title => <Text key={title} {...actionTextStyle}>{title}</Text>)}</ZStack>
  </HStack>
)

export function DevicePairingCard({
  showToast, onPaired, trailingAction, presentation, copy,
}: DevicePairingCardProps) {
  const { paired, pairingState, supported, operation, countdown, cancelable, pairDevice, importConfig, exportConfig,
    removePairing, cancelPairing } = usePairingConfig({ showToast, onPaired })
  const inToast = presentation === "toast"
  const [narrow, setNarrow] = useState(false)
  const processing = operation !== "idle"
  const countingDown = processing && !!countdown
  const showDescription = !pairingState.remote && (!paired || cancelable)

  const actionLabel = (title: string, icon: string, { tone, disabled = false }: {
    tone?: "primary" | "destructive"; disabled?: boolean
  } = {}) => {
    const ink = tone === "primary" ? "systemBlue" : tone === "destructive" ? deleteInk : "label"
    return <HStack {...actionLabelLayout} contentShape="rect"
      foregroundStyle={disabled ? "secondaryLabel" : ink}
      background={<Capsule fill="clear" glassEffect={pairingActionGlass}
        allowsHitTesting={false} accessibilityHidden />}>
      <Image systemName={icon} font="subheadline" frame={actionIconFrame} accessibilityHidden
        contentTransition="symbolEffect" />
      <Text {...actionTextStyle} contentTransition="opacity">{title}</Text>
    </HStack>
  }
  const descriptions = {
    idle: supported ? copy.description : copy.unsupported,
    routing: copy.routing,
    processing: copy.processing,
    waiting: copy.waiting,
    pairing: copy.pairing,
    verifying: copy.verifying,
  }
  const removeTitles: Record<PairingKind, string> = { classic: copy.removeClassic, remote: copy.removeRemote }
  const pairingMenu = (kind: PairingKind) => {
    const saved = pairingState[kind]
    const disabled = processing || (!supported && !saved)
    const title = saved ? kind === "classic" ? copy.exportClassic : copy.exportConfig
      : kind === "classic" ? copy.importClassic : copy.importFile
    return <Menu key={kind + "-menu"}
      label={actionLabel(saved ? copy.exportAction : copy.importFile,
        saved ? "square.and.arrow.up" : "square.and.arrow.down", { disabled })}
      accessibilityLabel={title} menuIndicator="hidden" disabled={disabled} frame={touchFrame}>
      <Button title={saved ? copy.exportFile : copy.paste} systemImage={saved ? "doc" : "doc.on.clipboard"}
        action={() => saved ? exportConfig("file", kind) : importConfig("paste", kind)} />
      <Button title={saved ? copy.copyConfig : copy.file} systemImage={saved ? "doc.on.doc" : "doc"}
        action={() => saved ? exportConfig("copy", kind) : importConfig("file", kind)} />
    </Menu>
  }
  const removeButton = (kind: PairingKind) => pairingState[kind] ? <Button buttonStyle="plain" role="destructive"
    key={kind + "-remove"} accessibilityLabel={removeTitles[kind]} disabled={processing} transition={Transition.opacity()}
    action={() => removePairing(kind)}>
    {actionLabel(copy.removeAction, "trash", { tone: "destructive", disabled: processing })}
  </Button> : null
  const title = inToast
    ? <Text {...cardTextLayout} {...titleStyle} contentTransition="opacity">{paired ? copy.paired : copy.unpaired}</Text>
    : pairingTextSlot({ paired: copy.paired, unpaired: copy.unpaired }, paired ? "paired" : "unpaired", titleStyle)
  const description = inToast
    ? showDescription && <Text {...cardTextLayout} {...descriptionStyle} contentTransition="opacity"
      transition={Transition.opacity()}>{descriptions[operation]}</Text>
    : pairingTextSlot(descriptions, showDescription ? operation : supported ? "routing" : undefined, descriptionStyle)
  const badge = <Image systemName={paired ? "checkmark.shield" : "iphone.radiowaves.left.and.right"}
    font="body" foregroundStyle={paired ? "systemGreen" : supported ? "systemBlue" : "secondaryLabel"}
    frame={{ width: 36, height: 36 }}
    background={{ style: "secondarySystemFill", shape: { type: "rect", cornerRadius: 10 } }}
    accessibilityHidden contentTransition="symbolEffect" />
  const status = <ZStack frame={touchFrame}>
    <TimerIntervalLabel from={countdown?.from ?? noDeadline} to={countdown?.to ?? noDeadline}
      countsDown showsHours={false} monospacedDigit font="subheadline" fontWeight="medium"
      foregroundStyle="secondaryLabel" accessibilityLabel={copy.countdown}
      opacity={countingDown ? 1 : 0} accessibilityHidden={!countingDown} allowsHitTesting={false} />
    <ProgressView controlSize="small" accessibilityLabel={copy.processing}
      frame={{ width: 20, height: 20 }} opacity={processing && !countingDown ? 1 : 0}
      accessibilityHidden={!processing || countingDown} allowsHitTesting={false} />
  </ZStack>

  const pairingRow = (kind: PairingKind, stacked: boolean) => {
    const connected = pairingState.active === kind
    const name = kind === "remote" ? copy.local : copy.classic
    const rowName = (visible = true) => <Text font="subheadline" fixedSize={cardTextLayout.fixedSize}
      opacity={visible ? 1 : 0} accessibilityHidden={!visible} allowsHitTesting={false}>{name}</Text>
    const connectionBadge = <HStack spacing={4} transition={inToast ? Transition.opacity() : undefined}
      accessibilityHidden allowsHitTesting={false}>
      <Image systemName="checkmark.circle.fill" font="caption2" foregroundStyle="systemGreen" />
      <Text font="caption2" foregroundStyle="secondaryLabel" fixedSize={cardTextLayout.fixedSize}>
        {copy.activeConnection}
      </Text>
    </HStack>
    const label = <HStack spacing={6} frame={leadingWidth}>
      <Image systemName={kind === "remote" ? "iphone" : "key"} font="body" foregroundStyle="secondaryLabel"
        frame={{ width: 22 }} accessibilityHidden />
      <VStack alignment="leading" spacing={2} accessibilityElement="combine" accessibilityLabel={name}
        accessibilityValue={connected ? copy.activeConnection : undefined}>
        {inToast ? rowName() : <ZStack alignment="leading">
          <VStack alignment="leading" spacing={2} opacity={connected ? 1 : 0}
            accessibilityHidden={!connected} allowsHitTesting={false}>
            {rowName()}
            {connectionBadge}
          </VStack>
          {rowName(!connected)}
        </ZStack>}
        {inToast && connected ? connectionBadge : null}
      </VStack>
    </HStack>
    const offersPairing = kind === "remote" && !pairingState.remote
    const canCancel = offersPairing && cancelable
    const accessory = offersPairing ? <Button key="pair-device" buttonStyle="plain" disabled={!supported || processing}
      accessibilityLabel={copy.directPairing} action={pairDevice} transition={Transition.opacity()}>
      {actionLabel(copy.directPairing, "link", { tone: "primary", disabled: !supported || processing })}
    </Button> : removeButton(kind)
    const Actions = stacked ? VStack : HStack
    const actions = <Actions spacing={actionSpacing} opacity={canCancel ? 0 : 1}
      allowsHitTesting={!canCancel} accessibilityHidden={canCancel}>
      {pairingMenu(kind)}
      {accessory}
    </Actions>
    const Row = stacked ? VStack : HStack
    return <Row spacing={8} frame={leadingWidth}>
      {label}
      <ZStack alignment="trailing" layoutPriority={1} frame={stacked ? trailingWidth : undefined}>
        {actions}
        {!inToast && <Actions spacing={actionSpacing} hidden accessibilityHidden allowsHitTesting={false}>
          {measureActionLabel([copy.importFile, copy.exportAction], "square.and.arrow.down")}
          {measureActionLabel(kind === "remote" ? [copy.directPairing, copy.removeAction] : [copy.removeAction], "trash")}
        </Actions>}
        {kind === "remote" ? <Button buttonStyle="borderless" frame={touchFrame}
          opacity={canCancel ? 1 : 0} allowsHitTesting={canCancel} disabled={!canCancel} accessibilityHidden={!canCancel}
          accessibilityLabel={copy.cancel} action={cancelPairing}>
          {actionLabel(copy.cancel, "xmark")}
        </Button> : null}
      </ZStack>
    </Row>
  }

  return (
    <VStack alignment="leading" spacing={8} padding={inToast ? 12 : { horizontal: 10, vertical: 8 }}
      frame={leadingWidth} {...(inToast ? frostedPairingSurface : undefined)}
      background={<GeometryReader allowsHitTesting={false} accessibilityHidden
        background={inToast ? frostedPairingBackground : undefined}>
        {({ size }) => <PairingLayoutWidth narrow={size.width < compactCardWidth} onChange={setNarrow} />}
      </GeometryReader>}
      animation={{ value: `${pairingState.remote}:${pairingState.classic}:${operation}:${countingDown}:${pairingState.active}`, animation: pairingAnimation }}>
      <HStack spacing={8}>
        {badge}{title}{!trailingAction || processing ? status : null}{trailingAction}
      </HStack>
      {description}
      <Divider />
      <EnvironmentValuesReader keys={["dynamicTypeSize"]}>
        {({ dynamicTypeSize }) => {
          const stacked = narrow || dynamicTypeSize === "xxLarge" || dynamicTypeSize === "xxxLarge"
            || !!dynamicTypeSize?.startsWith("accessibility")
          return <VStack alignment="leading" spacing={8}>
            {pairingRow("remote", stacked)}
            <Divider padding={{ leading: stacked ? 0 : 28 }} />
            {pairingRow("classic", stacked)}
          </VStack>
        }}
      </EnvironmentValuesReader>
    </VStack>
  )
}
