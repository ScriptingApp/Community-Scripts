import { Button, HStack, Image, Rectangle, Spacer, Text, useEffect, useState, VStack, type CommonViewProps } from "scripting"
import type { AppSearchResponse, AppVersionTuple } from "../types/appStore"
import { isAppSearchSuccess } from "../types/appStore"
import { useAppVersionSelection } from "../pages/SearchNext/store/useAppVersionSelection"
import { formatSize } from "../utils"
import StarRating from "./StarRating"
import { useStoreCardActions } from "./StoreAppActions"
import CachedAppIconImage from "../pages/SearchNext/components/CachedAppIconImage"
import { AppConfig } from "../constants/AppConfig"
import { PLATFORM } from "../constants/Platform"
import { fontCaption, fontAppName, GlassTag } from "../pages/SearchNext/components/GlassTag"
import { useCachedAppIcon, useDownload } from "../hooks"
import SkeletonShimmer from "../pages/SearchNext/components/SkeletonShimmer"
import type { AppVersionListProps } from "./AppVersionList"
import type { SearchCard } from "../pages/SearchNext/model/searchCards"
import { editableGlassRowStyleProps } from "./EditableGlassListPipeline/rendering/EditableGlassListRow"
import { tr } from "../localization"
import { displayError } from "../localization/feedback"

const formatRatingCount = (count?: number) =>
  count?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") ?? "0"

const freePriceTint = "secondaryLabel"
const paidPriceTint = "systemOrange"
const iconFrame = { width: 80, height: 80 }
const iconShape = { type: "rect", cornerRadius: 17, style: "continuous" } as const

function SearchResultDeleteAction({ id }: { id: string }) {
  const { removeTask } = useDownload(id)
  return <Button title="" systemImage="trash" tint="systemRed" accessibilityLabel={tr("删除下载任务")} action={removeTask} />
}

function SearchResultError({ error }: { error: unknown }) {
  return (
    <HStack spacing={16}>
      <Image
        systemName="exclamationmark.triangle"
        imageScale="large"
        foregroundStyle={paidPriceTint}
        frame={iconFrame}
      />
      <VStack alignment="leading" spacing={4}>
        <Text {...fontAppName}>{tr("未找到应用")}</Text>
        <Text {...fontCaption} foregroundStyle={freePriceTint}>{displayError(error, "搜索失败，请重试")}</Text>
      </VStack>
      <Spacer />
    </HStack>
  )
}

export default function SearchResultRow({ card, listRowInsets, onOpenHistory }: {
  card: SearchCard
  listRowInsets?: CommonViewProps["listRowInsets"]
  onOpenHistory: (history: AppVersionListProps) => void
}) {
  const [app, setApp] = useState(card.app)
  const [appVersionState] = useAppVersionSelection()
  const result = app && isAppSearchSuccess(app) ? app : undefined
  const loading = app === undefined
  const placeholder = loading ? "placeholder" : null
  const appIcon = useCachedAppIcon(result?.icon, true)
  const { store, requestedVersion } = card
  const [explicitSelection, setExplicitSelection] = useState<AppVersionTuple | undefined>(undefined)
  const selectedVersion = !requestedVersion && result ? appVersionState[result.id]?.[store.platform] : undefined
  const downloadVersion = explicitSelection?.[0] ?? requestedVersion ?? selectedVersion?.internalVersion ?? result?.externalVersionId
  const request = result && { id: result.id, name: result.name, icon: result.icon, internalVersion: downloadVersion, store }
  const { button: downloadButton, downloadAction } = useStoreCardActions(request)
  const displayVersion = explicitSelection
    ? (explicitSelection[1] === "????" ? explicitSelection[0] : explicitSelection[1])
    : selectedVersion?.bestChoice || result?.version || ""

  useEffect(() => {
    const reveal = (value: AppSearchResponse) => {
      void withAnimation(() => setApp(value))
    }
    const unsubscribe = card.subscribe(reveal)
    if (card.app && card.app !== app) reveal(card.app)
    return unsubscribe
  }, [card])

  return (
    <VStack
      {...editableGlassRowStyleProps}
      listRowInsets={listRowInsets}
      overlay={<SkeletonShimmer card={card} />}
      trailingSwipeActions={{
        allowsFullSwipe: false,
        actions: [...(downloadAction ? [downloadAction] : []), ...(result ? [<SearchResultDeleteAction id={result.id} />] : [])],
      }}
    >
      <VStack
        alignment="leading"
        padding={true}
        spacing={8}
        background={AppConfig.appearance.appIconAccent ? appIcon.background : undefined}
      >
        {app && !isAppSearchSuccess(app) ? <SearchResultError error={app.error} /> : (
          <>
            <HStack spacing={8}>
              <Text {...fontAppName} truncationMode="tail" lineLimit={1} redacted={placeholder} accessibilityHidden={loading}>
                {result?.name ?? "App Name Placeholder"}
              </Text>
              <Spacer />
              <Button
                action={() => {
                  if (!result) return
                  onOpenHistory({
                    id: result.id,
                    name: result.name,
                    store,
                    startVersionId: store.platform === PLATFORM.TV ? result.externalVersionId : undefined,
                    callback: (id, item) => {
                      if (requestedVersion) setExplicitSelection(item)
                      else useAppVersionSelection.dispatchState([id, store.platform, item])
                    },
                  })
                }}
                buttonStyle="plain"
                transition={Transition.opacity()}
                disabled={loading}
                accessibilityHidden={loading}
                redacted={placeholder}
              >
                <>
                  <Text {...fontCaption}>{store.platform === PLATFORM.TV ? tr("TV历史") : tr("历史")}</Text>
                  <Image systemName="chevron.right" imageScale="small" />
                </>
              </Button>
            </HStack>
            <Rectangle
              fill={{ light: "systemGray3", dark: "systemGray2" }}
              frame={{ height: 0.8, maxWidth: "infinity" }}
              opacity={0.7}
            />
            <HStack spacing={16}>
              <HStack padding={{ trailing: -20 }}>
                <CachedAppIconImage icon={appIcon} iconUrl={result?.icon} resizable frame={iconFrame}
                  clipShape={iconShape} accessibilityHidden />
                <VStack alignment="leading" spacing={4} redacted={placeholder} accessibilityHidden={loading}>
                  <HStack spacing={4}>
                    <GlassTag foregroundStyle={result && result.price !== "Free" ? paidPriceTint : freePriceTint}>
                      {result ? result.price === "Free" ? tr("免费") : result.price : "Price placeholder"}
                    </GlassTag>
                    <GlassTag>{result ? result.category ?? "" : "Category placeholder"}</GlassTag>
                  </HStack>
                  <HStack spacing={4}>
                    <GlassTag>{result ? displayVersion : "Version placeholder"}</GlassTag>
                    <GlassTag>{result ? formatSize(result.size) : "Size placeholder"}</GlassTag>
                  </HStack>
                  <HStack spacing={4}>
                    <StarRating score={result?.averageUserRating ?? 0} size="medium" />
                    <Text {...fontCaption} foregroundStyle={freePriceTint}>
                      ({formatRatingCount(result?.userRatingCount)})
                    </Text>
                  </HStack>
                </VStack>
              </HStack>
              <Spacer />
              {downloadButton ?? (
                <Text {...fontAppName} redacted="placeholder" accessibilityHidden>GET</Text>
              )}
            </HStack>
          </>
        )}
      </VStack>
    </VStack>
  )
}
