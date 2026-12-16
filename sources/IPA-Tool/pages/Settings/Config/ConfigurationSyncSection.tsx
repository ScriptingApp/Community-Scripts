import { Button, Capsule, Divider, HStack, Image, Spacer, Text, VStack, useRef, useState } from "scripting"
import type { ToastType } from "../../../components/Toast"
import {
  backupConfiguration,
  clearConfigurationBackup,
  getConfigurationSyncStatus,
  getLastConfigurationRestore,
  restoreConfiguration,
  unknownConfigurationDevice,
} from "../../../services/configurationSync"
import { ConfigSection } from "./ConfigSection"
import { getAppLanguage, tr } from "../../../localization"
import { displayError, showActionSheet } from "../../../localization/feedback"

interface Props {
  onRestored: () => void
  showToast: (type: ToastType, message: string) => void
}

const readStatus = () => {
  try {
    return getConfigurationSyncStatus()
  } catch {
    return null
  }
}

const dateLabel = (timestamp: number) => new Date(timestamp).toLocaleString(getAppLanguage(), {
  year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
})
const deviceLabel = (device: string) => device === unknownConfigurationDevice ? tr(unknownConfigurationDevice) : device

const actionForegrounds = {
  primary: "systemBlue",
  secondary: "label",
  destructive: { light: "#af292f", dark: "#ff858a" },
} as const

const regularGlass = typeof UIGlass === "undefined" ? undefined : UIGlass.regular()
const interactiveGlass = regularGlass?.interactive(true)

const SyncStatusRow = ({ icon, label, heading }: { icon: string; label: string; heading?: "title3" | "headline" }) => (
  <HStack spacing={8}>
    <Image systemName={icon} font={heading ? 19 : 17} fontWeight="medium"
      symbolRenderingMode={heading ? "monochrome" : "palette"}
      foregroundStyle={heading ? "systemBlue" : { primary: "systemBlue", secondary: "secondaryLabel" }}
      frame={{ width: 24 }} accessibilityHidden />
    <Text font={heading ?? "footnote"} fontWeight={heading ? "semibold" : undefined}
      foregroundStyle={heading ? "label" : "secondaryLabel"} fixedSize={{ horizontal: false, vertical: true }}>
      {label}
    </Text>
  </HStack>
)

function SyncAction({ title, icon, tone, disabled, action }: {
  title: string
  icon: string
  tone: keyof typeof actionForegrounds
  disabled: boolean
  action: () => void
}) {
  const glass = tone === "destructive" ? undefined : disabled ? regularGlass : interactiveGlass
  return (
    <Button buttonStyle="plain" disabled={disabled} action={action} accessibilityLabel={title}
      role={tone === "destructive" ? "destructive" : undefined}>
      <HStack spacing={6} padding={{ horizontal: tone === "destructive" ? 8 : 14 }}
        frame={{ minWidth: 44, minHeight: 44 }} contentShape="rect"
        foregroundStyle={disabled ? "secondaryLabel" : actionForegrounds[tone]}
        glassEffect={glass && { glass, shape: "capsule" }}
        background={glass ? undefined : <Capsule fill={tone === "destructive" ? "clear" : "secondarySystemFill"} />}>
        <Image systemName={icon} font="subheadline" accessibilityHidden />
        <Text font="subheadline" fontWeight={tone === "primary" ? "semibold" : "medium"}
          fixedSize={{ horizontal: false, vertical: true }}>{title}</Text>
      </HStack>
    </Button>
  )
}

export const ConfigurationSyncSection = ({ onRestored, showToast }: Props) => {
  const [status, setStatus] = useState(readStatus)
  const [lastRestore, setLastRestore] = useState(getLastConfigurationRestore)
  const [confirming, setConfirming] = useState(false)
  const busy = useRef(false)
  const metadata = status?.metadata
  const available = status?.available === true
  const statusTitle = available ? tr("备份无法恢复，请重新备份") : status ? tr("暂未读取到云端存档") : tr("无法访问钥匙串")
  const refresh = () => setStatus(readStatus())

  const run = (operation: () => void, success: string) => {
    try {
      operation()
      showToast("success", success)
    } catch (error) {
      showToast("error", displayError(error, "操作失败，请检查 iCloud 钥匙串后重试"))
    } finally {
      refresh()
    }
  }

  const backup = () => {
    if (!busy.current) run(backupConfiguration, tr("已备份，等待 iCloud 同步"))
  }
  const restore = () => {
    if (busy.current) return
    run(() => {
      setLastRestore(restoreConfiguration())
      onRestored()
    }, tr("已恢复到本机"))
  }
  const clear = async () => {
    if (busy.current) return
    busy.current = true
    setConfirming(true)
    try {
      const selected = await showActionSheet({
        title: tr("清除云端存档？"),
        message: tr("只清除云端存档，不影响已恢复到本机的账号或设置。"),
        actions: [{ label: tr("清除"), destructive: true }],
      })
      if (selected === 0) run(clearConfigurationBackup, tr("已请求清除云端存档"))
    } catch {
      showToast("error", tr("无法打开清除确认，请重试"))
    } finally {
      busy.current = false
      setConfirming(false)
    }
  }

  return (
    <ConfigSection title={tr("iCloud 配置同步")} footer={(
      <HStack spacing={6} alignment="firstTextBaseline" padding={{ horizontal: 4 }} foregroundStyle="secondaryLabel">
        <Image systemName="lock" font="caption" accessibilityHidden />
        <Text font="caption" fixedSize={{ horizontal: false, vertical: true }}>
          {tr("备份含已保存的密码。备份会覆盖云端存档；恢复会覆盖本机账号和同步设置。")}
        </Text>
      </HStack>
    )}>
      <VStack alignment="leading" spacing={8} padding={8}
        frame={{ maxWidth: "infinity", alignment: "leading" }} onAppear={refresh}>
        <VStack alignment="leading" spacing={4} padding={{ bottom: 4 }}>
          <SyncStatusRow icon="icloud" heading={metadata ? "title3" : "headline"}
            label={metadata ? deviceLabel(metadata.device) : statusTitle} />
          {metadata ? (
            <SyncStatusRow icon="icloud.and.arrow.up" label={tr("备份于 {0}", dateLabel(metadata.backedUpAt))} />
          ) : null}
          {lastRestore ? (
            <SyncStatusRow icon="icloud.and.arrow.down" label={tr("恢复于 {0}", dateLabel(lastRestore.restoredAt))} />
          ) : null}
        </VStack>
        <Divider accessibilityHidden />
        <HStack spacing={8} frame={{ maxWidth: "infinity" }}>
          <SyncAction title={tr("备份")} icon="arrow.up" tone="primary" disabled={confirming} action={backup} />
          <SyncAction title={tr("恢复")} icon="arrow.counterclockwise" tone="secondary" disabled={confirming || !metadata} action={restore} />
          <Spacer minLength={0} />
          <SyncAction title={tr("清除")} icon="trash" tone="destructive" disabled={confirming || !available} action={clear} />
        </HStack>
      </VStack>
    </ConfigSection>
  )
}
