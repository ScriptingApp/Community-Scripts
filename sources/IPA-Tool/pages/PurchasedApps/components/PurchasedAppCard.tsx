import {
  Button,
  HStack,
  Text,
  useMemo,
} from "scripting"
import AppCardLayout, { AppCardHistoryLabel } from "../../../components/AppCardLayout"
import AppCardGlass, { appCardGlassOutline } from "../../../components/AppCardGlass"
import { AppIconAccentBackground } from "../../../components/AppIconStyle"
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
import { usePurchasedAppIconColors } from "../hooks/usePurchasedAppIconColors"
import { usePurchasedAppRefresh } from "../hooks/usePurchasedAppRefresh"
import { getAppLanguage, tr } from "../../../localization"
import PurchasedAppSwipe from "./PurchasedAppSwipe"
import {
  hasPurchasedCardData,
  type PurchasedAppItem,
  type RegisterPurchasedAppUpdate,
  type UpdatePurchasedApp,
} from "../model/types"

const freePriceTint = "secondaryLabel"
const paidPriceTint = "systemOrange"

const formatPurchaseDate = (date?: Date) =>
  date ? date.toLocaleDateString(getAppLanguage()) : undefined

const formatRatingCount = (count?: number) =>
  count?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") ?? "0"

type PurchasedAppCardProps = {
  account: string
  item: PurchasedAppItem
  store: Store
  updateItem: UpdatePurchasedApp
  registerUpdate: RegisterPurchasedAppUpdate
  onOpenHistory: (item: PurchasedAppItem) => void
}

/** 单一已购卡片：已有字段直接展示，缺失字段在相同结构中显示占位。 */
export default function PurchasedAppCard({
  account,
  item,
  store,
  updateItem,
  registerUpdate,
  onOpenHistory,
}: PurchasedAppCardProps) {
  usePurchasedAppRefresh(item.id, registerUpdate)
  usePurchasedAppIconColors(item, updateItem)

  const [appVersionState] = useAppVersionSelection()
  const hasCardData = hasPurchasedCardData(item)
  const selectedVersion = appVersionState[item.id]?.[store.platform]
  const displayVersion = selectedVersion?.bestChoice || item.version
  const displayDate = formatPurchaseDate(item.purchaseDate)
  const displaySize = item.size === undefined ? "Size placeholder" : formatSize(item.size)
  const ratingCount = formatRatingCount(item.userRatingCount)
  const priceTint = item.price === "Free" ? freePriceTint : paidPriceTint
  const showAccent = AppConfig.appearance.appIconAccent
    && !!item.dominantColor

  const background = useMemo(
    () => showAccent
      ? <AppIconAccentBackground colors={item.dominantColor!} />
      : undefined,
    [showAccent, item.dominantColor],
  )

  const request = {
    id: item.id, name: item.name, store, account, icon: item.icon,
    internalVersion: selectedVersion?.internalVersion ?? item.externalVersionId,
  }
  const { button, downloadAction } = useStoreCardActions(request)

  const card = (
    <AppCardLayout
      name={item.name}
      icon={item.icon ? { imageUrl: item.icon } : null}
      accentBackground={<AppCardGlass accent={background} />}
      outline={appCardGlassOutline}
      placeholder={!hasCardData}
      headerAccessory={displayDate ? (
        <Text {...fontCaption} foregroundStyle={freePriceTint}>{displayDate}</Text>
      ) : undefined}
      history={
        <Button action={() => onOpenHistory(item)} buttonStyle="plain">
          <AppCardHistoryLabel />
        </Button>
      }
      details={
        <>
          <HStack spacing={4}>
            <GlassTag foregroundStyle={priceTint}>{item.price === "Free" ? tr("免费") : item.price ?? "Price placeholder"}</GlassTag>
            <GlassTag>{item.category ?? "Category placeholder"}</GlassTag>
          </HStack>
          <HStack spacing={4}>
            <GlassTag unredacted>{displayVersion}</GlassTag>
            <GlassTag>{displaySize}</GlassTag>
          </HStack>
          <HStack spacing={4}>
            <StarRating score={item.averageUserRating ?? 0} size="small" spacing={2} />
            <Text {...fontCaption} foregroundStyle={freePriceTint} lineLimit={1} minScaleFactor={0.85}>
              ({ratingCount})
            </Text>
          </HStack>
        </>
      }
      download={button!}
    />
  )
  return <PurchasedAppSwipe id={item.id} account={account} downloadAction={downloadAction}>
    {card}
  </PurchasedAppSwipe>
}
