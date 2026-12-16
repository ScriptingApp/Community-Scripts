export interface TapArbiterActions {
  onSingleTap(): void
  onDoubleTap(): void
}

export class TapArbiter {
  private pendingTimer?: ReturnType<typeof setTimeout>
  private lastTapAt = 0
  private timerGeneration = 0
  private disposed = false

  constructor(
    private readonly actions: TapArbiterActions,
    private readonly doubleTapIntervalMs = 280,
  ) {}

  registerTap(now = Date.now()): "pending-single" | "double" | "ignored" {
    if (this.disposed) return "ignored"
    const interval = now - this.lastTapAt
    if (this.pendingTimer !== undefined && interval >= 0 && interval <= this.doubleTapIntervalMs) {
      this.timerGeneration += 1
      clearTimeout(this.pendingTimer)
      this.pendingTimer = undefined
      this.lastTapAt = 0
      this.actions.onDoubleTap()
      return "double"
    }

    this.cancelPending()
    this.lastTapAt = now
    const generation = this.timerGeneration
    this.pendingTimer = setTimeout(() => {
      if (this.disposed || generation !== this.timerGeneration) return
      this.pendingTimer = undefined
      this.lastTapAt = 0
      this.actions.onSingleTap()
    }, this.doubleTapIntervalMs)
    return "pending-single"
  }

  cancelPending(): void {
    this.timerGeneration += 1
    if (this.pendingTimer !== undefined) clearTimeout(this.pendingTimer)
    this.pendingTimer = undefined
    this.lastTapAt = 0
  }

  dispose(): void {
    this.disposed = true
    this.cancelPending()
  }
}
