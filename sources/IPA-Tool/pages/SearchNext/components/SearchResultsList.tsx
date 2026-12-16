import { ForEach, List, Section, VStack, useMemo, type CommonViewProps, type ListProps } from "scripting"
import SearchResultRow from "../../../components/SearchResultRow"
import type { AppVersionListProps } from "../../../components/AppVersionList"
import type { SearchCard } from "../model/searchCards"

type Props = {
  items: Observable<SearchCard[]>
  presented: boolean
  onOpenHistory: (history: AppVersionListProps) => void
  listProps: Omit<ListProps & CommonViewProps, "children">
}

export default function SearchResultsList({ items, presented, onOpenHistory, listProps }: Props) {
  // 搜索框/toast 等 List 宿主更新不重新生成原生行集合及 builder。
  const results = useMemo(() => (
    <Section>
      <ForEach data={items} builder={(card, index) => (
        <SearchResultRow key={card.id} card={card} onOpenHistory={onOpenHistory}
          listRowInsets={index === 0 ? { top: 0, leading: 16, bottom: 16, trailing: 16 } : undefined} />
      )} />
    </Section>
  ), [items, onOpenHistory])
  return (
    <VStack spacing={0} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      opacity={presented ? 1 : 0}
      allowsHitTesting={presented} accessibilityHidden={!presented}
      animation={{ animation: Animation.smooth({ duration: 0.28 }), value: presented }}>
      <List scrollContentBackground="hidden" listStyle="plain" listRowSpacing={-15}
        scrollDismissesKeyboard="immediately" {...listProps}>{results}</List>
    </VStack>
  )
}
