import { Button, Divider, HStack, Image, ProgressView, Spacer, Text, VStack, ZStack, useRef, useState } from "scripting"
import type { ToastType } from "../../../components/Toast"
import { CacheCleanupGroups, type CacheCleanupKind } from "../../../constants/AppResources"
import { tr, type AppLanguage } from "../../../localization"
import { displayError, showActionSheet } from "../../../localization/feedback"
import { clearRegisteredCaches, readCacheCleanupCounts, type CacheCleanupCount } from "../../../utils/clearAppResources"
import { ConfigSection } from "./ConfigSection"

type Counts = Partial<Record<CacheCleanupKind, CacheCleanupCount>>
type Props = { language: AppLanguage; showToast: (type: ToastType, message: string) => void }

const cacheRows = {
  icons: { title: () => tr("应用图标"), icon: "square.grid.2x2" },
  purchased: { title: () => tr("已购列表"), icon: "bag" },
  versions: { title: () => tr("版本缓存"), icon: "clock" },
  appCards: { title: () => tr("App 资料缓存"), icon: "doc.text" },
} satisfies Record<CacheCleanupKind, { title: () => string; icon: string }>

const countLabel = (count: CacheCleanupCount | undefined, language: AppLanguage) => {
  if (count === undefined) return tr("正在统计…")
  if ("unavailable" in count) return tr("无法统计")
  const number = (value: number) => value.toLocaleString(language)
  switch (count.id) {
    case "icons": return tr("{0} 张图标", number(count.count))
    case "purchased": return tr("账号 {0} · App {1}", number(count.accounts), number(count.apps))
    case "versions": return tr("iOS {0} · tvOS {1}", number(count.ios), number(count.tv))
    case "appCards": return tr("{0} 条资料", number(count.count))
  }
}

const useCacheCleanup = (showToast: Props["showToast"]) => {
  const [counts, setCounts] = useState<Counts>({})
  const [busy, setBusy] = useState<CacheCleanupKind | "all" | null>(null)
  const locked = useRef(false)
  const visible = useRef(false)
  const countRevision = useRef(0)

  const refreshCounts = async (id?: CacheCleanupKind) => {
    const revision = ++countRevision.current
    const results = await readCacheCleanupCounts(id)
    if (revision !== countRevision.current) return
    const next = Object.fromEntries(results.map(count => [count.id, count]))
    setCounts(previous => id ? { ...previous, ...next } : next)
  }

  const onAppear = () => {
    if (visible.current) return
    visible.current = true
    void refreshCounts()
  }

  const onDisappear = () => {
    visible.current = false
    countRevision.current++
  }

  const clear = async (id?: CacheCleanupKind) => {
    if (locked.current) return
    locked.current = true
    setBusy(id ?? "all")
    let confirmed = false
    try {
      confirmed = await showActionSheet({
        title: id ? tr("清理{0}？", cacheRows[id].title()) : tr("清理全部缓存？"),
        message: tr("仅清理本机缓存，保留账号、配对、设置和已下载的安装包。"),
        actions: [{ label: tr("清理"), destructive: true }],
      }) === 0
      if (!confirmed) return
      await clearRegisteredCaches(id)
      showToast("success", tr("缓存已清理"))
    } catch (error) {
      showToast("error", displayError(error, "无法清理缓存，请重试"))
    } finally {
      if (confirmed && visible.current) await refreshCounts(id)
      locked.current = false
      setBusy(null)
    }
  }

  return { counts, busy, onAppear, onDisappear, clear }
}

function CacheCleanupRow({ title, icon, detail, clearLabel = title, pending, disabled, action }: {
  title: string
  icon: string
  detail?: string
  clearLabel?: string
  pending: boolean
  disabled: boolean
  action: () => void
}) {
  return (
    <HStack spacing={8}>
      <Image systemName={icon} font="subheadline" foregroundStyle="secondaryLabel" frame={{ width: 22 }} accessibilityHidden />
      <Text font="subheadline" foregroundStyle="label" fixedSize={{ horizontal: false, vertical: true }}>{title}</Text>
      {detail === undefined ? <Spacer minLength={0} /> : (
        <Text font="footnote" foregroundStyle="secondaryLabel" monospacedDigit multilineTextAlignment="trailing"
          frame={{ maxWidth: "infinity", alignment: "trailing" }}
          fixedSize={{ horizontal: false, vertical: true }}>{detail}</Text>
      )}
      <Button buttonStyle="plain" disabled={disabled} accessibilityLabel={clearLabel} action={action}>
        <ZStack frame={{ minWidth: 44, minHeight: 44 }} contentShape="rect"
          foregroundStyle={disabled ? "tertiaryLabel" : "secondaryLabel"}>
          {pending ? <ProgressView progressViewStyle="circular" controlSize="small" accessibilityHidden /> :
            <Image systemName="trash" font="subheadline" accessibilityHidden />}
        </ZStack>
      </Button>
    </HStack>
  )
}

export function CacheCleanupSection({ language, showToast }: Props) {
  const { counts, busy, onAppear, onDisappear, clear } = useCacheCleanup(showToast)
  const disabled = busy !== null
  return (
    <ConfigSection title={tr("缓存清理")}>
      <VStack alignment="leading" spacing={8} padding={{ horizontal: 6 }} onAppear={onAppear} onDisappear={onDisappear}>
        <CacheCleanupRow title={tr("清除所有")} icon="externaldrive" disabled={disabled}
          pending={busy === "all"} action={() => { void clear() }} />
        <Divider accessibilityHidden />
        {CacheCleanupGroups.map(({ id }) => {
          const { title: getTitle, icon } = cacheRows[id]
          const title = getTitle()
          const count = counts[id]
          return <CacheCleanupRow key={id} title={title} icon={icon} detail={countLabel(count, language)}
            clearLabel={tr("清理{0}", title)} disabled={disabled || count === undefined}
            pending={busy === id} action={() => { void clear(id) }} />
        })}
      </VStack>
    </ConfigSection>
  )
}
