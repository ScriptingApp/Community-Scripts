import { Button } from "scripting"
import { tr } from "../localization"
import { stackSwipeActionButton, swipeActionButtonStyle } from "./SwipeActionStyle"

export type DownloadPackageSwipeHost = "stack" | "list"

const downloadPackageSymbol = "arrow.down.document"

export const downloadPackageSwipeButton = (action: () => void | Promise<void>, host: DownloadPackageSwipeHost = "stack") => {
  const accessibilityLabel = tr("下载 IPA")
  if (host === "list") return <Button {...swipeActionButtonStyle} systemImage={downloadPackageSymbol} imageScale="medium"
    tint="systemBlue" accessibilityLabel={accessibilityLabel} action={action} />
  return stackSwipeActionButton({ systemName: downloadPackageSymbol, tint: "systemBlue", accessibilityLabel, action })
}
