import { HStack, Image, ZStack, type VStackProps, type VirtualNode } from "scripting"
import { AppArtworkBadge } from "../../../components/AppArtworkBadge"
import { AppCardHistoryLabel } from "../../../components/AppCardLayout"
import CachedAppArtwork from "../../../components/CachedAppArtwork"
import { downloadIconLayout } from "../../../components/DownloadIcon"
import { tr } from "../../../localization"
import { usePurchasedAppRefresh } from "../hooks/usePurchasedAppRefresh"
import type { PurchasedAppItem, RegisterPurchasedAppUpdate } from "../model/types"
import PurchasedAppSwipe from "./PurchasedAppSwipe"

type PlatformProps = { item: PurchasedAppItem; registerUpdate: RegisterPurchasedAppUpdate }

const useCommercePlatform = ({ item, registerUpdate }: PlatformProps) => {
  usePurchasedAppRefresh(item.id, registerUpdate, "platform")
  return item.lookupKind
}

const canDownload = (kind: PurchasedAppItem["lookupKind"]) => kind !== undefined && kind !== "mac-software"

/** 状态由已有 Lookup 补齐，未确认时占位，确认后只切换这个操作位。 */
export function PurchasedCommerceAction({ slot, action, ...platform }: PlatformProps & {
  slot: "history" | "download"
  action?: VirtualNode
}) {
  const kind = useCommercePlatform(platform)
  if (canDownload(kind)) return action ?? null
  if (slot === "history") return kind === undefined ? (
    <HStack opacity={0} allowsHitTesting={false} accessibilityHidden>
      <AppCardHistoryLabel />
    </HStack>
  ) : null
  return (
    <ZStack {...downloadIconLayout} allowsHitTesting={false} accessibilityHidden={kind === undefined}>
      {kind === "mac-software" ? <Image systemName="nosign" scaleEffect={1.3}
        foregroundStyle="secondaryLabel" accessibilityLabel={tr("不支持下载 Mac 应用")} /> : null}
    </ZStack>
  )
}

export function PurchasedCommerceArtwork(props: PlatformProps) {
  const kind = useCommercePlatform(props)
  return (
    <CachedAppArtwork iconUrl={props.item.icon} size={80} cornerRadius={17} overlay={kind === "mac-software" ? {
      alignment: "bottomTrailing",
      content: <AppArtworkBadge text={tr("Mac")} accessibilityLabel={tr("Mac 应用")} size="large" />,
    } : undefined} />
  )
}

export function PurchasedCommerceSwipe({ item, registerUpdate, account, downloadAction, children }: PlatformProps &
  Pick<VStackProps, "children"> & { account: string; downloadAction?: VirtualNode }) {
  const kind = useCommercePlatform({ item, registerUpdate })
  return (
    <PurchasedAppSwipe id={item.id} account={account} downloadAction={canDownload(kind) ? downloadAction : undefined}>
      {children}
    </PurchasedAppSwipe>
  )
}
