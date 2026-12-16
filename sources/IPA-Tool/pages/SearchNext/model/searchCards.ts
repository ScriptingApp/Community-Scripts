import type { Store } from "../../../constants/Platform"
import type { AppSearchResponse, AppSearchSuccess } from "../../../types/appStore"

const maxAnimatedSkeletons = 7
const skeletonIntervalMs = 80
const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

const createSearchCard = (
  id: string, store: Store, isWaiting: () => boolean, app?: AppSearchResponse, requestedVersion?: string,
) => {
  const listeners = new Set<(app: AppSearchResponse) => void>()

  return {
    id,
    store,
    requestedVersion,
    isWaiting,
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
export type SearchVersionTarget = { app: AppSearchSuccess; store: Store }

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
  let received = false
  const response = results.finally(() => { received = true })
  const isWaiting = () => !received && isCurrent()
  let cards: SearchCard[] = []

  const addSkeletons = async (): Promise<void> => {
    if (!isCurrent() || cards.length >= count) return

    const start = cards.length
    const end = start < maxAnimatedSkeletons ? start + 1 : count
    cards = [...cards, ...Array.from({ length: end - start }, (_, index) =>
      createSearchCard(cardId(start + index), store, isWaiting, undefined, requestedVersion))]
    const entrance = showCards(cards)
    if (cards.length === count) return entrance
    await Promise.all([entrance, wait(skeletonIntervalMs).then(addSkeletons)])
  }

  const [apps] = await Promise.all([response, addSkeletons()])
  if (!isCurrent()) return
  await wait(0)
  if (!isCurrent()) return

  const nextCards = apps.map((app, index) => {
    const card = cards[index]
    if (!card) return createSearchCard(cardId(index), store, isWaiting, app, requestedVersion)
    card.resolve(app)
    return card
  })
  if (nextCards.length !== cards.length) void showCards(nextCards)
  return nextCards.length > 0
}
