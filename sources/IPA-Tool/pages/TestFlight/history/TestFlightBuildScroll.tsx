import { ScrollView, VStack, useState, type VirtualNode } from "scripting"
import { TestFlightBuildSizeReader } from "./TestFlightBuildCardHeight"
import { historyCardInset } from "./TestFlightHistoryCard"

const maxHeight = 300
const indicatorInset = 4
const translationHeaderInset = 44

export default function TestFlightBuildScroll({ children, header, translationAction }: {
  children: VirtualNode
  header?: VirtualNode
  translationAction?: VirtualNode | null
}) {
  const [overflows, setOverflows] = useState(false)
  const contentInsets = { leading: historyCardInset, trailing: historyCardInset - indicatorInset }
  const bodyBesideAction = !header && !!translationAction
  const content = (
    <VStack alignment="leading" spacing={8} frame={{ maxWidth: "infinity", alignment: "leading" }}
      fixedSize={{ horizontal: false, vertical: true }}
      padding={contentInsets}
      background={<TestFlightBuildSizeReader report={height => setOverflows(height > maxHeight)} />}>
      {header ? (
        <VStack alignment="leading"
          frame={{ minHeight: translationAction ? 44 : undefined, alignment: "leading" }}
          padding={{ trailing: translationAction ? translationHeaderInset : 0 }}>
          {header}
        </VStack>
      ) : null}
      {bodyBesideAction ? (
        <VStack alignment="leading" frame={{ minHeight: 44, alignment: "topLeading" }}
          padding={{ trailing: translationHeaderInset }}>
          {children}
        </VStack>
      ) : children}
    </VStack>
  )

  return (
    <VStack alignment="leading" spacing={0} padding={{ trailing: indicatorInset }}>
      <VStack alignment="leading" spacing={0} clipped
        frame={{ maxHeight, maxWidth: "infinity", alignment: "topLeading" }}
        overlay={translationAction ? {
          alignment: "topTrailing",
          content: <VStack padding={{ trailing: contentInsets.trailing }}>{translationAction}</VStack>,
        } : undefined}>
        {overflows ? (
          <ScrollView axes="vertical" frame={{ height: maxHeight, maxWidth: "infinity" }} scrollBounceBehavior="basedOnSize">
            {content}
          </ScrollView>
        ) : content}
      </VStack>
    </VStack>
  )
}
