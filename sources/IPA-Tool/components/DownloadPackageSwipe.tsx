import { Button } from "scripting"
import { tr } from "../localization"

export const downloadPackageSwipeButton = (action: () => void | Promise<void>) =>
  <Button title="" systemImage="icloud.and.arrow.down" imageScale="medium" tint="systemBlue"
    accessibilityLabel={tr("下载 IPA")} action={action} />
