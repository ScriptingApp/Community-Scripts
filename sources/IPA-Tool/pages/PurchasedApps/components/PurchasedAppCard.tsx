import {
  Button,
  HStack,
  Text,
} from "scripting"
import AppCardLayout, { AppCardHistoryLabel } from "../../../components/AppCardLayout"
import AppCardGlass, { appCardGlassOutline } from "../../../components/AppCardGlass"
import { appArtworkBadgeOverlay } from "../../../components/AppArtworkBadge"
import CachedAppArtwork from "../../../components/CachedAppArtwork"
import CachedAppIconAccent from "../../../components/CachedAppIconAccent"
import StarRating from "../../../components/StarRating"
import { useStoreCardActions } from "../../../components/StoreAppActions"
import { AppConfig } from "../../../constants/AppConfig"
import type { Store } from "../../../constants/Platform"
import { formatSize } from "../../../utils"
import {
  fontCaption,
  GlassTag,
} from "../../SearchNext/components/GlassTag"
import { useAppVersionSelection } from "../../SearchNext/store/useAppVersionSelection"
import { usePurchasedAppRefresh } from "../hooks/usePurchasedAppRefresh"
import { getAppLanguage, tr } from "../../../localization"
import PurchasedAppSwipe from "./PurchasedAppSwipe"
import {
  hasPurchasedCardData,
  type PurchasedAppItem,
  type RegisterPurchasedAppUpdate,
} from "../model/types"

const secondaryTint = "secondaryLabel"
const paidPriceTint = "systemOrange"

const formatPurchaseDate = (date?: Date) =>
  date ? date.toLocaleDateString(getAppLanguage()) : undefined

const formatRatingCount = (count?: number) =>
  count?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") ?? "0"

type PurchasedAppCardProps = {
  account: string
  item: PurchasedAppItem
  store: Store
  registerUpdate: RegisterPurchasedAppUpdate
  onOpenHistory: (item: PurchasedAppItem) => void
}

/** 单一已购卡片：已有字段直接展示，缺失字段在相同结构中显示占位。 */
export default function PurchasedAppCard({
  account,
  item,
  store,
  registerUpdate,
  onOpenHistory,
}: PurchasedAppCardProps) {
  usePurchasedAppRefresh(item.id, registerUpdate)

  const [appVersionState] = useAppVersionSelection()
  const hasCardData = hasPurchasedCardData(item)
  const selectedVersion = appVersionState[item.id]?.[store.platform]
  const displayVersion = selectedVersion?.bestChoice || item.version
  const displayDate = formatPurchaseDate(item.purchaseDate)
  const price = item.price?.trim() ?? ""
  const displayPrice = price === "Free" ? tr("免费") : price || (hasCardData ? "—" : "Price placeholder")
  const displayCategory = item.category || (hasCardData ? "—" : "Category placeholder")
  const displaySize = item.size === undefined ? (hasCardData ? "—" : "Size placeholder") : formatSize(item.size)
  const ratingCount = formatRatingCount(item.userRatingCount)
  const priceTint = /\p{Decimal_Number}/u.test(price) ? paidPriceTint : secondaryTint
  const background = AppConfig.appearance.appIconAccent && item.icon
    ? <CachedAppIconAccent iconUrl={item.icon} />
    : undefined

  const request = {
    id: item.id, name: item.name, store, account, icon: item.icon,
    internalVersion: selectedVersion?.internalVersion,
  }
  const commerce = item.commerceYear !== undefined
  const mac = commerce && item.lookupKind === "mac-software"
  const disabledLabel = mac ? tr("不支持下载 Mac 应用")
    : commerce && item.lookupKind === undefined ? tr("正在加载") : undefined
  const { button, downloadAction } = useStoreCardActions(request, "stack", disabledLabel)
  const history = (
    <Button action={() => { if (!disabledLabel) onOpenHistory(item) }} buttonStyle="plain" disabled={!!disabledLabel}>
      <AppCardHistoryLabel />
    </Button>
  )

  const card = (
    <AppCardLayout
      name={item.name}
      artwork={<CachedAppArtwork iconUrl={item.icon} size={80} cornerRadius={17}
        overlay={mac ? appArtworkBadgeOverlay("mac") : undefined} />}
      accentBackground={<AppCardGlass accent={background} />}
      outline={appCardGlassOutline}
      placeholder={!hasCardData}
      headerAccessory={displayDate ? (
        <Text {...fontCaption} foregroundStyle={secondaryTint} lineLimit={1} minScaleFactor={0.8}>{displayDate}</Text>
      ) : undefined}
      history={history}
      details={
        <>
          <HStack spacing={4}>
            <GlassTag foregroundStyle={priceTint}>{displayPrice}</GlassTag>
            <GlassTag>{displayCategory}</GlassTag>
          </HStack>
          <HStack spacing={4}>
            <GlassTag unredacted>{displayVersion}</GlassTag>
            <GlassTag>{displaySize}</GlassTag>
          </HStack>
          <HStack spacing={4}>
            <StarRating score={item.averageUserRating ?? 0} size="small" spacing={2} />
            <Text {...fontCaption} foregroundStyle={secondaryTint} lineLimit={1} minScaleFactor={0.85}>
              ({ratingCount})
            </Text>
          </HStack>
        </>
      }
      download={button}
    />
  )
  return <PurchasedAppSwipe id={item.id} account={account} downloadAction={downloadAction}>
    {card}
  </PurchasedAppSwipe>
}
