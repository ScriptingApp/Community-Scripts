import {
  Button, Circle, Divider, ForEach, HStack, Image, LazyVStack, Menu, Navigation, ProgressView, ScrollView,
  Text, TextField, VStack, ZStack, useCallback, useEffect, useObservable, useRef, useState, type VirtualNode,
} from "scripting"
import { glassCardLayoutProps } from "./GlassCardStyle"
import { type AppVersionItem } from "../types/appStore"
import { PLATFORM, type Store } from "../constants/Platform"
import { apiGetAppVersionList, apiGetAppVersions3rd } from "../services/api"
import { canDirectlyInstallStoreApp, type StoreDownloadRequest } from "../services/api/storeDownload"
import { useAuth } from "../hooks/useAuth"
import { useRsdStreamAvailable } from "../hooks/useRsdStreamAvailable"
import { useStartAppDownload } from "../hooks/useStartAppDownload"
import { tr } from "../localization"
import { displayError } from "../localization/feedback"

export interface AppVersionListProps {
  id: string
  name: string
  store: Store
  startVersionId?: string
  onClose?: () => void
  callback?: (id: string, item: AppVersionItem[number]) => void
  onRequestVersion?: (request: StoreDownloadRequest) => void
}

type VersionEntry = {
  id: string
  externalVersionId: string
  bundleVersion: string
}

const toVersionEntries = (versions: AppVersionItem): VersionEntry[] => {
  const byId = new Map<string, VersionEntry>()
  for (const [externalVersionId, bundleVersion] of versions) {
    const id = `${externalVersionId}-${bundleVersion}`
    if (!byId.has(id)) byId.set(id, { id, externalVersionId, bundleVersion })
  }
  return [...byId.values()]
}

const leadingColumn = { maxWidth: "infinity", alignment: "leading" } as const
const centerColumn = { maxWidth: "infinity", alignment: "center" } as const
const historyInset = 20
const columnSpacing = 12
const versionRowSpacing = 16
const actionTarget = { width: 44, height: 44 }
const actionFace = { width: 36, height: 36 }

const normalizeVersionSearch = (value: string) => value.normalize("NFKC").trim().toLowerCase()

function VersionAction({ children }: { children: VirtualNode }) {
  const glass = typeof UIGlass === "undefined" ? undefined : UIGlass.regular().tint("systemBlue").interactive(false)
  return (
    <ZStack frame={actionTarget}>
      <Circle fill={glass ? "clear" : "systemBlue"} frame={actionFace} clipShape="circle"
        glassEffect={glass ? { glass, shape: "circle" } : undefined} allowsHitTesting={false} accessibilityHidden />
      {children}
    </ZStack>
  )
}

const versionActionLabel = (systemName: string, loading?: boolean) => (
  <Image systemName={systemName} font={16} fontWeight="semibold" foregroundStyle="white"
    frame={actionTarget} contentShape="rect"
    contentTransition={loading === undefined ? undefined : "symbolEffect"}
    symbolEffect={loading === undefined ? undefined : { effect: "bounce", value: loading }} />
)

export function AppVersionList({ id, name, store, startVersionId, onClose, callback, onRequestVersion }: AppVersionListProps) {
  const { isLoggedIn, account } = useAuth().authState
  const { platform, country } = store
  const dismiss = Navigation.useDismiss()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [emptyMessage, setEmptyMessage] = useState<string | null>(null)
  const [filter, setFilter] = useState("")
  const query = useObservable("")
  const items = useObservable<VersionEntry[]>([])
  const allEntries = useRef<VersionEntry[] | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeLoad = useRef<object | null>(null)
  const { startAppDownload } = useStartAppDownload()
  const canInstall = useRsdStreamAvailable(isLoggedIn && canDirectlyInstallStoreApp(store))

  const selectVersion = (item: VersionEntry) => {
    onClose?.()
    callback?.(id, [item.externalVersionId, item.bundleVersion])
  }

  const requestVersion = (item: VersionEntry, installMode?: StoreDownloadRequest["installMode"]) => {
    if (installMode === "stream" && !canInstall) return
    const request = { id, name, store, internalVersion: item.externalVersionId, installMode }
    if (onRequestVersion) {
      onRequestVersion(request)
      dismiss()
      return
    }
    selectVersion(item)
    if (!onClose) dismiss()
    void startAppDownload(request)
  }

  const clearLoadingTimer = useCallback(() => {
    if (timerRef.current === null) return
    clearTimeout(timerRef.current)
    timerRef.current = null
  }, [])

  const applyFilter = useCallback((value: string) => {
    const search = normalizeVersionSearch(value)
    setFilter(search)
    const entries = allEntries.current
    if (!entries) return
    clearLoadingTimer()
    const matches = search ? entries.filter(item =>
      item.externalVersionId.includes(search) || normalizeVersionSearch(item.bundleVersion).includes(search)) : entries
    items.setValue(matches)
    setEmptyMessage(!entries.length ? tr("暂无历史版本记录") : !matches.length ? tr("没有匹配的版本") : null)
  }, [clearLoadingTimer, items])

  const refreshVersions = useCallback(async () => {
    if (activeLoad.current || timerRef.current !== null) return
    const load = {}
    activeLoad.current = load
    allEntries.current = null
    setLoading(true)
    setError(null)
    setEmptyMessage(null)
    items.setValue([])

    try {
      if (!isLoggedIn && platform === PLATFORM.TV) throw new Error(tr("tvOS 历史版本需要先登录"))
      const versions = isLoggedIn
        ? await apiGetAppVersionList(id, { platform, country }, startVersionId)
        : await apiGetAppVersions3rd(id)
      if (activeLoad.current !== load) return

      const entries = toVersionEntries(versions)
      allEntries.current = entries
      const reveal = (count: number) => {
        const complete = count === entries.length
        const nextCount = count < 9 ? count + 1 : entries.length
        timerRef.current = complete ? null : setTimeout(() => reveal(nextCount), 100)
        void withAnimation(() => items.setValue(complete ? entries : entries.slice(0, count)))
      }
      if (normalizeVersionSearch(query.value) || !entries.length) applyFilter(query.value)
      else reveal(1)
    } catch (error: unknown) {
      if (activeLoad.current !== load) return
      setError(displayError(error, "无法加载版本，请重试"))
    } finally {
      if (activeLoad.current === load) {
        activeLoad.current = null
        setLoading(false)
      }
    }
  }, [id, isLoggedIn, account, platform, country, startVersionId, items, query, applyFilter])

  useEffect(() => {
    query.subscribe(applyFilter)
    void refreshVersions()
    return () => {
      query.unsubscribe(applyFilter)
      activeLoad.current = null
      allEntries.current = null
      clearLoadingTimer()
    }
  }, [refreshVersions, clearLoadingTimer, query, applyFilter])

  return (
    <VStack spacing={0}>
      <HStack spacing={12} padding={{ horizontal: historyInset, top: 16, bottom: 12 }}>
        <Text font="title2" lineLimit={1} frame={leadingColumn}>{name}</Text>
        <HStack spacing={6} layoutPriority={1} frame={{ minWidth: 100, idealWidth: 140, maxWidth: 160 }}
          padding={{ horizontal: 10 }} background={{ style: "tertiarySystemFill", shape: "capsule" }}>
          <Image systemName="magnifyingglass" font="subheadline" foregroundStyle="secondaryLabel" accessibilityHidden />
          <TextField title={tr("搜索版本")} value={query} font="subheadline" textFieldStyle="plain"
            textInputAutocapitalization="never" autocorrectionDisabled frame={{ minHeight: 44 }} />
        </HStack>
      </HStack>
      <HStack spacing={columnSpacing} padding={{ horizontal: historyInset, vertical: 4 }}>
        <Text font="subheadline" foregroundStyle="secondaryLabel" frame={leadingColumn}>{tr("版本 ID")}</Text>
        <Text font="subheadline" foregroundStyle="secondaryLabel" frame={centerColumn}>{tr("版本号")}</Text>
        <VersionAction>
          <Button action={refreshVersions} accessibilityLabel={tr("刷新版本列表")} buttonStyle="plain" disabled={loading}>
            {versionActionLabel("arrow.clockwise", loading)}
          </Button>
        </VersionAction>
      </HStack>
      <ScrollView key={`history:${filter}`} scrollDismissesKeyboard="immediately" scrollBounceBehavior="always"
        frame={{ maxHeight: "infinity" }}>
        <LazyVStack spacing={versionRowSpacing} padding={{ horizontal: historyInset, top: 12, bottom: historyInset }}>
          <ForEach data={items} builder={item => (
            <VStack key={item.id} spacing={versionRowSpacing} shadow={glassCardLayoutProps.shadow}>
              <HStack spacing={columnSpacing}>
                <Button buttonStyle="plain" action={() => selectVersion(item)}>
                  <Text frame={{ ...leadingColumn, minHeight: 44 }} contentShape="rect">{item.externalVersionId}</Text>
                </Button>
                <Button buttonStyle="plain" action={() => selectVersion(item)}>
                  <Text frame={{ ...centerColumn, minHeight: 44 }} contentShape="rect">{item.bundleVersion}</Text>
                </Button>
                <VersionAction>
                  <Menu accessibilityLabel={tr("下载操作 {0}", item.bundleVersion)} menuIndicator="hidden" buttonStyle="plain"
                    label={versionActionLabel("arrowshape.down")}>
                    <Button title={tr("下载 IPA")} systemImage="arrow.down" action={() => requestVersion(item)} />
                    <Button title={tr("安装")} systemImage="iphone" disabled={!canInstall}
                      action={() => requestVersion(item, "stream")} />
                  </Menu>
                </VersionAction>
              </HStack>
              <Divider />
            </VStack>
          )} />
          {loading ? <ProgressView progressViewStyle="circular" padding={true} /> : null}
          {error ? (
            <HStack spacing={8} padding={true}>
              <Image systemName="xmark.circle" imageScale="large" foregroundStyle="systemRed" accessibilityHidden />
              <Text foregroundStyle="secondaryLabel">{error}</Text>
            </HStack>
          ) : null}
          {emptyMessage ? <Text foregroundStyle="secondaryLabel" padding={true}>{emptyMessage}</Text> : null}
        </LazyVStack>
      </ScrollView>
    </VStack>
  )
}

export const renderAppVersionSheet = (props: AppVersionListProps) => (
  <VStack spacing={0} presentationDetents={[700]} presentationDragIndicator="visible"
    presentationContentInteraction="scrolls">
    <AppVersionList {...props} />
  </VStack>
)
