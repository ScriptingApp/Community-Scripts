export type BuildCardHeights = { summary?: number; detail: number; closing?: true }
type Layout = { summary?: number; detail?: number; hasSummary: boolean }
type Card = {
  layout?: Layout
  heights: BuildCardHeights
  render: (heights: BuildCardHeights) => void
  select?: (expanded: boolean) => void
}

export const createTestFlightBuildCardMotion = () => {
  const cards = new Map<string, Card>()
  const onReady = new Map<string, () => void>()
  let selected: string | null = null
  let ready: string | null = null
  let readyTimer: ReturnType<typeof setTimeout> | undefined
  let animation: symbol | undefined

  const lock = () => {
    ready = null
    if (readyTimer !== undefined) clearTimeout(readyTimer)
    readyTimer = undefined
  }

  const unlockNextTurn = () => {
    const id = selected
    if (id === null || ready === id || readyTimer !== undefined || !onReady.has(id)) return
    readyTimer = setTimeout(() => {
      readyTimer = undefined
      ready = id
      onReady.get(id)?.()
    }, 0)
  }

  const publish = (card: Card, heights: BuildCardHeights) => {
    if (card.heights.summary === heights.summary && card.heights.detail === heights.detail &&
        card.heights.closing === heights.closing) return
    card.heights = heights
    card.render(heights)
  }

  const play = (retarget = false) => {
    if (animation && !retarget) return
    const opening = selected === null ? undefined : cards.get(selected)
    if (opening && opening.layout?.detail === undefined) return

    const tracks = Array.from(cards).flatMap(([id, card]) => {
      if (!card.layout) return []
      const expanded = id === selected
      const target = {
        summary: expanded || !card.layout.hasSummary ? 0 : card.layout.summary,
        detail: expanded ? card.layout.detail ?? 0 : 0,
      }
      if ((card.heights.summary ?? target.summary) === target.summary && card.heights.detail === target.detail) {
        if (!animation || !card.heights.closing) publish(card, target)
        return []
      }
      return [{ id, card, target }]
    })
    if (!tracks.length) {
      if (opening && !animation) unlockNextTurn()
      return
    }

    lock()
    const token = Symbol()
    animation = token
    const commit = () => {
      if (animation !== token) return
      for (const { id, card, target } of tracks) {
        if (cards.get(id) !== card) continue
        const closing = target.detail === 0 && (card.heights.detail > 0 || card.heights.closing)
        publish(card, closing ? { ...target, closing: true } : target)
      }
    }
    const finish = () => {
      if (animation !== token) return
      animation = undefined
      play()
    }
    void withAnimation(Animation.smooth({ duration: 0.24 }), "removed", commit).then(finish, () => {
      commit()
      finish()
    })
  }

  const stop = () => {
    lock()
    animation = undefined
  }

  return {
    observe: (id: string, render: Card["render"], select?: Card["select"]) => {
      const card: Card = { heights: { detail: 0 }, render, select }
      cards.set(id, card)
      return () => {
        if (cards.get(id) !== card) return
        cards.delete(id)
        if (!cards.size) stop()
        else if (id === selected) play()
      }
    },
    measure: (id: string, layout: Layout) => {
      const card = cards.get(id)
      if (!card) return
      const openingMeasured = id === selected && card.layout?.detail === undefined && layout.detail !== undefined
      card.layout = layout
      play(openingMeasured)
    },
    toggle: (id: string) => {
      lock()
      const previous = selected
      selected = previous === id ? null : id
      if (previous !== null) cards.get(previous)?.select?.(false)
      if (selected !== null) cards.get(selected)?.select?.(true)
      play(true)
    },
    isSelected: (id: string) => selected === id,
    isReady: (id: string) => ready === id,
    onExpanded: (id: string, resume: () => void) => {
      onReady.set(id, resume)
      if (id === selected) {
        lock()
        play()
      }
      return () => {
        if (onReady.get(id) === resume) onReady.delete(id)
      }
    },
    stop,
  }
}

export type TestFlightBuildCardMotion = ReturnType<typeof createTestFlightBuildCardMotion>
