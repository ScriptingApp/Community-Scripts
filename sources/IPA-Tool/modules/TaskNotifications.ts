const progressInterval = 125

export type TaskNotification<Progress, Transition> = { kind: "progress"; value: Progress } | Transition

export class TaskNotifications<Progress, Transition> {
  private listeners = new Set<(event: TaskNotification<Progress, Transition>) => void>()
  private latest?: { kind: "progress"; value: Progress }
  private timer?: ReturnType<typeof setTimeout>

  subscribe(listener: (event: TaskNotification<Progress, Transition>) => void) {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  progress(value: Progress) {
    this.latest = { kind: "progress", value }
    this.timer ??= setTimeout(() => this.flush(), progressInterval)
  }

  publish(transition: TaskNotification<Progress, Transition>) {
    this.flush()
    this.enqueue(transition)
  }

  clear() {
    this.cancelTimer()
    this.latest = undefined
    this.listeners.clear()
  }

  private cancelTimer() {
    if (this.timer === undefined) return
    clearTimeout(this.timer)
    this.timer = undefined
  }

  private flush() {
    this.cancelTimer()
    const progress = this.latest
    this.latest = undefined
    if (progress) this.enqueue(progress)
  }

  private enqueue(event: TaskNotification<Progress, Transition>) {
    const listeners = [...this.listeners]
    if (!listeners.length) return
    void Promise.resolve().then(() => {
      for (const listener of listeners) {
        if (!this.listeners.has(listener)) continue
        void Promise.try(() => listener(event)).catch(() => console.warn("TASK_NOTIFICATION_LISTENER_FAILED"))
      }
    })
  }
}
