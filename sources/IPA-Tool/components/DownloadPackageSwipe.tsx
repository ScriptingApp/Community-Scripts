import { Button } from "scripting"
import { tr } from "../localization"
import { stackSwipeActionAppearance, swipeActionButtonStyle } from "./SwipeActionStyle"

export type DownloadPackageSwipeHost = "stack" | "list"

const downloadPackageSymbol = "arrow.down.document"

export const downloadPackageSwipeButton = (action: () => void | Promise<void>, host: DownloadPackageSwipeHost = "stack") => {
  const appearance = host === "list"
    ? { ...swipeActionButtonStyle, systemImage: downloadPackageSymbol, imageScale: "medium" } as const
    : stackSwipeActionAppearance(downloadPackageSymbol)
  return <Button {...appearance} tint="systemBlue" accessibilityLabel={tr("下载 IPA")} action={action} />
}
