import { normalizeStoreAppKind, type AppSearchSuccess, type ITunesSearchResultItem } from "../../../types/appStore"
import { currencyCodeToSymbol } from "../../tool/currency"
import { formatAppIconUrl } from "./artwork"

/** 搜索与 Lookup 共用同一套卡片字段，缺失的数值和价格不补默认值。 */
export const formatITunesApp = (app: ITunesSearchResultItem): AppSearchSuccess => {
  const { trackId, price, currency = "", averageUserRating, userRatingCount } = app
  const size = Number(app.fileSizeBytes)
  const priceText = app.formattedPrice?.trim() || (price === 0 ? "Free"
    : price !== undefined && price > 0 ? `${currencyCodeToSymbol(currency)}${price.toFixed(2)}` : undefined)
  return {
    id: String(trackId),
    name: app.trackName ?? app.trackCensoredName ?? "",
    lookupKind: normalizeStoreAppKind(app.kind),
    description: app.description ?? "",
    icon: formatAppIconUrl(app.artworkUrl512 || app.artworkUrl100 || app.artworkUrl60),
    category: app.genres?.join(" • ") || app.primaryGenreName || "",
    version: app.version ?? "",
    size: Number.isFinite(size) && size > 0 ? size : undefined,
    price: priceText,
    averageUserRating: averageUserRating == null ? undefined : Number(averageUserRating.toFixed(1)),
    userRatingCount,
    minimumOsVersion: app.minimumOsVersion ?? "",
    currency,
  }
}
