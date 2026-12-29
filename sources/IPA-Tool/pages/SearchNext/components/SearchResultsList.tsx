import { ForEach, List, VStack, useEffect, useObservable, type CommonViewProps } from "scripting"
import SearchResultRow from "./SearchResultRow"
import type { AppVersionListProps } from "../../../components/AppVersionList"
import type { AppLanguage } from "../../../localization"
import type { SearchResultItems } from "../model/searchCards"

type Props = {
  items: SearchResultItems
  language?: AppLanguage
  onOpenHistory: (history: AppVersionListProps) => void
  onPurchase: (appId: string) => Promise<void>
  presented: boolean
  scrollProps: Pick<CommonViewProps, "scrollEdgeEffectStyle" | "toolbarVisibility" | "toast" | "searchable" | "onSubmit">
}

const cardInset = 16
const topContentMargin = { edges: "top", insets: 0, placement: "scrollContent" } as const
const rowInsets = { top: 0, leading: cardInset, bottom: 0, trailing: cardInset }

export default function SearchResultsList({ items, language, onOpenHistory, onPurchase, presented, scrollProps }: Props) {
  const rows = useObservable(() => items.value)

  useEffect(() => {
    const unsubscribe = items.subscribe(cards => rows.setValue(cards))
    if (items.value !== rows.value) rows.setValue(items.value)
    return unsubscribe
  }, [items, rows])

  return (
    <VStack spacing={0} frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      opacity={presented ? 1 : 0}
      allowsHitTesting={presented} accessibilityHidden={!presented}
      animation={{ animation: Animation.smooth({ duration: 0.28 }), value: presented }}>
      <List listStyle="plain" listRowSpacing={cardInset} scrollContentBackground="hidden"
        scrollDisabled={!presented} scrollDismissesKeyboard="immediately"
        contentMargins={topContentMargin} {...scrollProps}>
        <ForEach data={rows} builder={card => (
          <SearchResultRow key={card.id} card={card} language={language} listRowInsets={rowInsets}
            onOpenHistory={onOpenHistory} onPurchase={onPurchase} />
        )} />
      </List>
    </VStack>
  )
}
