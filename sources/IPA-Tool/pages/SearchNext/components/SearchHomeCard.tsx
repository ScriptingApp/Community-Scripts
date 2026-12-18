import { Button, Capsule, FlowLayout, HStack, ScrollView, Spacer, Text, VStack, useRef } from "scripting"
import EmptyState from "../../../components/EmptyState"
import type { useSearchHistory } from "../hooks/useSearchHistory"
import QuickSwitchAccountMenu from "./QuickSwitchAccountMenu"
import SearchOptions, { type SearchPreferences } from "./SearchOptions"
import { tr } from "../../../localization"

type Props = {
  history: ReturnType<typeof useSearchHistory>
  historyHidden: boolean
  onSelectHistory: (query: string) => void
}

function HistoryChipLabel({ query }: { query: string }) {
  return (
    <Text font="body" fontWeight="medium" foregroundStyle="label"
      padding={{ horizontal: 16, vertical: 10 }} frame={{ minHeight: 44 }}
      background={<Capsule fill="clear"
        glassEffect={{ glass: UIGlass.regular().interactive(false), shape: "capsule" }} />}
      contentShape="capsule">{query}</Text>
  )
}

function SearchHistory({ history, items, onSelectHistory }: Pick<Props, "onSelectHistory" | "history"> & {
  items: Props["history"]["items"]
}) {
  if (!items.length) {
    return (
      <EmptyState systemImage="magnifyingglass" title={tr("输入 App 名称或 ID 后搜索")}
        frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "center" }}
        offset={{ x: 0, y: -24 }} />
    )
  }

  return (
    <VStack alignment="leading" spacing={10}
      frame={{ maxWidth: "infinity", alignment: "leading" }}>
      <HStack frame={{ minHeight: 44 }}>
        <Text font="headline" fontWeight="semibold" accessibilityHeading="h2">{tr("搜索历史")}</Text>
        <Spacer />
        <Button title={tr("清空")} action={history.clear} accessibilityLabel={tr("清空搜索记录")}
          buttonStyle="borderless" font="footnote" fontWeight="medium" foregroundStyle="secondaryLabel"
          frame={{ minWidth: 44, minHeight: 44 }} />
      </HStack>
      <ScrollView axes="vertical" scrollDismissesKeyboard="immediately" scrollBounceBehavior="always"
        frame={{ maxHeight: "infinity" }}>
        <FlowLayout spacing={10} frame={{ maxWidth: "infinity", alignment: "leading" }}>
          {items.map(item => (
            <VStack key={item.id} spacing={0}
              contentShape={{ kind: "contextMenuPreview", shape: "capsule" }}
              contextMenu={{
                preview: <HistoryChipLabel query={item.query} />,
                menuItems: <Button title={tr("删除")} systemImage="trash" role="destructive"
                  action={() => history.remove(item.query)} />,
              }}>
              <Button action={() => onSelectHistory(item.query)} buttonStyle="plain"
                accessibilityLabel={tr("搜索 {0}", item.query)} accessibilityHint={tr("长按可删除这条记录")}>
                <HistoryChipLabel query={item.query} />
              </Button>
            </VStack>
          ))}
        </FlowLayout>
      </ScrollView>
    </VStack>
  )
}

export function SearchHeader({ search }: { search: SearchPreferences }) {
  return (
    <VStack alignment="leading" spacing={18}
      padding={{ horizontal: 16, top: 8, bottom: 18 }} frame={{ maxWidth: "infinity", alignment: "leading" }}>
      <HStack spacing={12}>
        <Text font="largeTitle" fontWeight="bold" accessibilityHeading="h1"
          fixedSize={{ horizontal: true, vertical: false }}>{tr("搜索")}</Text>
        <Spacer minLength={8} />
        <QuickSwitchAccountMenu placement="searchHeader" />
      </HStack>
      <SearchOptions search={search} />
    </VStack>
  )
}

export default function SearchHomeCard({ history, historyHidden, onSelectHistory }: Props) {
  const visibleItems = useRef(history.items)
  if (!historyHidden) visibleItems.current = history.items

  return (
    <VStack spacing={0} padding={{ horizontal: 16, bottom: visibleItems.current.length ? 16 : 0 }}
      compositingGroup={true}
      opacity={historyHidden ? 0 : 1}
      allowsHitTesting={!historyHidden} accessibilityHidden={historyHidden}
      animation={{ animation: Animation.smooth({ duration: 0.28 }), value: historyHidden }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "topLeading" }}>
      <SearchHistory history={history} items={visibleItems.current} onSelectHistory={onSelectHistory} />
    </VStack>
  )
}
