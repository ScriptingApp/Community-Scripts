import type { VideoItem, VideoProvider } from "./models"

export interface VideoQueueSnapshot {
  history: readonly VideoItem[]
  current?: VideoItem
  upcoming: readonly VideoItem[]
  isFetching: boolean
}

export class VideoQueueController {
  private readonly history: VideoItem[] = []
  private readonly upcoming: VideoItem[] = []
  private current?: VideoItem
  private fillPromise?: Promise<void>
  private disposed = false

  constructor(
    private readonly provider: VideoProvider,
    private readonly upcomingTarget = 2,
    private readonly historyLimit = 20,
  ) {}

  async initialize(): Promise<VideoItem> {
    this.assertActive()
    if (!this.current) this.current = await this.provider.fetchNext()
    return this.current
  }

  async replaceCurrent(): Promise<VideoItem> {
    this.assertActive()
    const replacement = this.upcoming.shift() ?? await this.provider.fetchNext()
    this.current = replacement
    void this.ensureUpcoming().catch((error) => {
      if (!this.disposed) console.warn(`替换失败视频后补充队列失败：${this.describeError(error)}`)
    })
    return replacement
  }

  async ensureUpcoming(target = this.upcomingTarget): Promise<void> {
    this.assertActive()
    const desired = Math.max(0, Math.floor(target))
    if (this.upcoming.length >= desired) return

    if (!this.fillPromise) {
      this.fillPromise = this.fillUpcoming(desired).finally(() => {
        this.fillPromise = undefined
      })
    }
    await this.fillPromise

    // 调用期间目标可能提高；前一轮结束后继续补齐新目标。
    if (!this.disposed && this.upcoming.length < desired) {
      await this.ensureUpcoming(desired)
    }
  }

  async moveNext(): Promise<VideoItem> {
    this.assertActive()
    if (!this.current) await this.initialize()
    if (this.upcoming.length === 0) await this.ensureUpcoming(1)

    const next = this.upcoming.shift()
    if (!next || !this.current) throw new Error("没有可切换的下一条视频")

    this.history.push(this.current)
    if (this.history.length > this.historyLimit) {
      this.history.splice(0, this.history.length - this.historyLimit)
    }
    this.current = next
    void this.ensureUpcoming().catch((error) => {
      if (!this.disposed) console.warn(`补充待播队列失败：${this.describeError(error)}`)
    })
    return next
  }

  movePrevious(): VideoItem | undefined {
    this.assertActive()
    const previous = this.history.pop()
    if (!previous || !this.current) return undefined

    this.upcoming.unshift(this.current)
    this.current = previous
    return previous
  }

  rollbackMove(direction: "previous" | "next"): VideoItem | undefined {
    this.assertActive()
    if (!this.current) return undefined

    if (direction === "next") {
      const previous = this.history.pop()
      if (!previous) return undefined
      this.upcoming.unshift(this.current)
      this.current = previous
      return previous
    }

    const restored = this.upcoming.shift()
    if (!restored) return undefined
    this.history.push(this.current)
    this.current = restored
    return restored
  }

  snapshot(): VideoQueueSnapshot {
    return {
      history: [...this.history],
      current: this.current,
      upcoming: [...this.upcoming],
      isFetching: this.fillPromise !== undefined,
    }
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.provider.cancel()
    this.history.length = 0
    this.upcoming.length = 0
    this.current = undefined
  }

  private async fillUpcoming(target: number): Promise<void> {
    while (!this.disposed && this.upcoming.length < target) {
      const item = await this.provider.fetchNext()
      if (this.disposed) return
      if (!this.containsURL(item.url)) this.upcoming.push(item)
    }
  }

  private containsURL(url: string): boolean {
    return this.current?.url === url
      || this.history.some((item) => item.url === url)
      || this.upcoming.some((item) => item.url === url)
  }

  private assertActive(): void {
    if (this.disposed) throw new Error("视频队列已释放")
  }

  private describeError(error: unknown): string {
    return error instanceof Error ? error.message : String(error)
  }
}
