import type { ScrollPhase } from "scripting"

export const createTestFlightListMotion = () => {
  let scrolling = false
  let animations = 0
  let pendingReveal: (() => void) | undefined
  const waiting = new Set<() => void>()
  let scheduled = false

  const notify = () => {
    if (scheduled || scrolling || animations || !waiting.size) return
    scheduled = true
    void Promise.resolve().then(() => {
      scheduled = false
      for (const task of waiting) {
        if (scrolling || animations) return
        waiting.delete(task)
        task()
      }
    })
  }
  const hold = () => {
    animations++
    return () => {
      animations--
      notify()
    }
  }
  const animate = (animation: Animation, commit: () => void) => {
    const release = hold()
    void withAnimation(animation, "removed", commit).then(release, release)
  }
  const onScrollPhaseChange = (_previous: ScrollPhase, phase: ScrollPhase) => {
    if (scrolling === (phase !== "idle")) return
    scrolling = phase !== "idle"
    if (scrolling) return
    const reveal = pendingReveal
    pendingReveal = undefined
    reveal?.()
    notify()
  }
  return {
    get busy() { return scrolling || animations > 0 },
    whenSettled: (task: () => void) => {
      if (scrolling || animations) waiting.add(task)
      else task()
    },
    cancelSettled: (task: () => void) => { waiting.delete(task) },
    hold,
    animate,
    onScrollPhaseChange,
    revealWhenIdle: (reveal: () => void) => {
      if (scrolling) pendingReveal = reveal
      else reveal()
    },
    cancelReveal: (reveal?: () => void) => {
      if (pendingReveal === reveal) pendingReveal = undefined
    },
  }
}

export type TestFlightListMotion = ReturnType<typeof createTestFlightListMotion>
