import { StartupReveal } from "../../../app/startup/context"
import { VStack } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { PaperBrand } from "../../../PaperElements"
import { LoopbackStatus } from "../ConnectionStatus/LoopbackStatus"
import { RelayCard } from "../RelayCard/RelayCard"

type IPhoneLayoutProps = { model: RelayModel; width: number; initialPage: number; bottomPadding?: number }

export const IPhoneLayout = ({ model, width, initialPage, bottomPadding = 27 }: IPhoneLayoutProps): VirtualNode => (
  <VStack alignment="leading" spacing={0} padding={{ horizontal: 24, bottom: bottomPadding }} frame={{ width }}>
    <VStack alignment="leading" spacing={0} padding={{ top: 22 }}>
      <PaperBrand wide={false} />
    </VStack>
    <StartupReveal part="connection"><LoopbackStatus model={model} width={width - 48} compact /></StartupReveal>
    <RelayCard model={model} initialPage={initialPage} width={width - 48} />
  </VStack>
)
