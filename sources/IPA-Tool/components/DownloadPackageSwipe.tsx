import { Button } from "scripting"
import { tr } from "../localization"

export const downloadPackageSwipeButton = (action: () => void | Promise<void>, systemImage = "arrow.down.document") =>
  <Button title="" systemImage={systemImage} imageScale="medium" tint="systemBlue"
    accessibilityLabel={tr("下载 IPA")} action={action} />
