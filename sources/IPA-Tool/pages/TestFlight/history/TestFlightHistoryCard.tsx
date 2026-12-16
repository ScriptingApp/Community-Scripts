import { ZStack, type CommonViewProps, type VStackProps, type VirtualNode } from "scripting"
import AppCardGlass, { appCardGlassOutline } from "../../../components/AppCardGlass"
import { AppCardSurface } from "../../../components/AppCardLayout"

export const historyCardInset = 12
export type HistoryCardMeasurement = VirtualNode | undefined

export function TestFlightHistoryCard({ children, accentBackground, measurement, fullWidth }: Pick<VStackProps, "children"> & {
  accentBackground?: CommonViewProps["background"]
  measurement?: HistoryCardMeasurement
  fullWidth?: boolean
}) {
  return (
    <ZStack background={measurement}>
      <AppCardSurface accentBackground={<AppCardGlass accent={accentBackground} />} outline={appCardGlassOutline} compact
        contentPadding={fullWidth ? { vertical: 8 } : undefined}>
        {children}
      </AppCardSurface>
    </ZStack>
  )
}
