import type { Store } from "../../../constants/Platform"
import type { AppSearchResponse } from "../../../types/appStore"

const maxAnimatedSkeletons = 7
const skeletonIntervalMs = 80
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

const createSearchCard = (
  id: string, store: Store, app?: AppSearchResponse, requestedVersion?: string,
) => {
  const listeners = new Set<(app: AppSearchResponse) => void>()

  return {
    id,
    store,
    requestedVersion,
    get app() { return app },
    resolve: (result: AppSearchResponse) => {
      app = result
      listeners.forEach(listener => listener(result))
    },
    subscribe: (listener: (app: AppSearchResponse) => void) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

export type SearchCard = ReturnType<typeof createSearchCard>

export const createSearchResultItems = () => {
  let value: SearchCard[] = []
  let listener: ((cards: SearchCard[]) => void) | undefined
  return {
    get value() { return value },
    setValue: (cards: SearchCard[]) => {
      value = cards
      listener?.(cards)
    },
    subscribe: (render: (cards: SearchCard[]) => void) => {
      listener = render
      return () => {
        if (listener === render) listener = undefined
      }
    },
  }
}

export type SearchResultItems = ReturnType<typeof createSearchResultItems>

export const presentSearchCards = async ({
  token, store, count, results, isCurrent, showCards, requestedVersion,
}: {
  token: number
  store: Store
  count: number
  results: Promise<AppSearchResponse[]>
  isCurrent: () => boolean
  showCards: (cards: SearchCard[]) => Promise<void>
  requestedVersion?: string
}) => {
  const cardId = (index: number) => `search-${token}-${index}`
  let cards: SearchCard[] = []

  const addSkeletons = async (): Promise<void> => {
    if (!isCurrent() || cards.length >= count) return

    const start = cards.length
    const end = start < maxAnimatedSkeletons ? start + 1 : count
    cards = [...cards, ...Array.from({ length: end - start }, (_, index) =>
      createSearchCard(cardId(start + index), store, undefined, requestedVersion))]
    const entrance = showCards(cards)
    if (cards.length === count) return entrance
    await Promise.all([entrance, wait(skeletonIntervalMs).then(addSkeletons)])
  }

  const [apps] = await Promise.all([results, addSkeletons()])
  if (!isCurrent()) return
  await wait(0)
  if (!isCurrent()) return

  const nextCards = apps.map((app, index) => {
    const card = cards[index]
    if (!card) return createSearchCard(cardId(index), store, app, requestedVersion)
    card.resolve(app)
    return card
  })
  if (nextCards.length !== cards.length) void showCards(nextCards)
  return nextCards.length > 0
}
