import { WorkspaceRegion } from "../../../app/navigation/WorkspaceRegion"
import { StartupReveal } from "../../../app/startup/context"
import { VStack, HStack, ScrollView, Text, Spacer, Image } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { PaperKicker } from "../../../PaperElements"
import { RelayCard } from "../RelayCard/RelayCard"
import { useTheme } from "../../../theme"
import { pageLayout } from "../../../layouts/pageLayout"
import { IPadSidebar } from "./iPadSidebar"

import type { WorkspaceNavigation } from "../../../app/navigation/workspaceRoute"

type IPadLayoutProps = { model: RelayModel; width: number; initialPage: number; navigation?: WorkspaceNavigation }

export const IPadLayout = ({ model, width, initialPage, navigation }: IPadLayoutProps): VirtualNode => {
  const theme = useTheme()
  const { inset, workInset, leftWidth, workWidth } = pageLayout(width)

  const work = <ScrollView frame={{ width: width - leftWidth, maxHeight: Infinity }} clipped>
    <VStack alignment="leading" spacing={0}
      padding={{ horizontal: workInset, top: 32, bottom: 28 }} frame={{ width: width - leftWidth }}>
      <StartupReveal part="heading"><HStack spacing={10} padding={{ bottom: 24 }}>
        <VStack alignment="leading" spacing={8}>
          <PaperKicker>YOUR PRIVATE WORKSPACE</PaperKicker>
          <Text font={{ name: "PingFangSC-Regular", size: 19 }} kerning={1} accessibilityAddTraits="isHeader">
            TestFlight 工作台
          </Text>
        </VStack>
        <Spacer />
        <HStack spacing={5} foregroundStyle={theme.textSecondary}>
          <Image systemName="lock" font={10} accessibilityHidden />
          <Text font={{ name: "PingFangSC-Regular", size: 9 }}>仅本机</Text>
        </HStack>
      </HStack></StartupReveal>
      <RelayCard model={model} initialPage={initialPage} width={workWidth} wide />
    </VStack>
    </ScrollView>
  return <HStack alignment="top" spacing={0} frame={{ maxHeight: Infinity }}>
    <IPadSidebar model={model} width={leftWidth} inset={inset} navigation={navigation} />
    {navigation ? <WorkspaceRegion navigation={navigation} section="relay" width={width - leftWidth} work>{work}</WorkspaceRegion> : work}
  </HStack>
}
