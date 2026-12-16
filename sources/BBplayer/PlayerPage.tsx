import {
  AppEvents,
  AVPlayerView,
  Button,
  GeometryReader,
  Image,
  Navigation,
  ProgressView,
  Rectangle,
  Text,
  VStack,
  ZStack,
  useEffect,
  useMemo,
  useObservable,
  useRef,
  useState,
} from "scripting"
import type { PIPStatus, ScenePhase } from "scripting"
import { KwaiVideoProvider, VideoProviderError } from "./KwaiVideoProvider"
import { VideoQueueController } from "./VideoQueueController"
import { decideSwipe } from "./SwipePolicy"
import { TapArbiter } from "./TapArbiter"
import { PlaceholderOverlay } from "./PlaceholderOverlay"
import type { VideoItem } from "./models"

type PlaybackPhase = "loading" | "playing" | "paused" | "error"
type PlayerSlot = 0 | 1
type PlayerPair = [AVPlayer, AVPlayer]

const PLAYER_ROTATION_SWITCHES = 25
const PLAYER_ROTATION_INTERVAL_MS = 20 * 60 * 1000
const BACKGROUND_ROTATION_THRESHOLD_MS = 5 * 60 * 1000

function makePlayerPair(): PlayerPair {
  const pair: PlayerPair = [new AVPlayer(), new AVPlayer()]
  for (const player of pair) {
    player.volume = 1
    player.defaultRate = 1
    player.numberOfLoops = -1
  }
  return pair
}

function releasePlayerPair(pair: PlayerPair): void {
  for (const player of pair) {
    player.stop()
    player.dispose()
  }
}

export function PlayerPage() {
  const dismiss = Navigation.useDismiss()
  const initialPlayers = useMemo(() => makePlayerPair(), [])
  const playersRef = useRef<PlayerPair>(initialPlayers)
  const retiredPairs = useRef<PlayerPair[]>([])
  const queue = useMemo(() => new VideoQueueController(new KwaiVideoProvider(), 2, 20), [])
  const pipStatus = useObservable<PIPStatus>()
  const intendedPlaying = useRef(true)
  const mounted = useRef(true)
  const requestGeneration = useRef(0)
  const switching = useRef(false)
  const closing = useRef(false)
  const scenePhaseRef = useRef<ScenePhase>("active")
  const systemBlocked = useRef(false)
  const interrupted = useRef(false)
  const playbackFailureCount = useRef(0)
  const phaseRef = useRef<PlaybackPhase>("loading")
  const playbackActionRef = useRef<() => void>(() => {})
  const heartActionRef = useRef<() => void>(() => {})
  const heartGeneration = useRef(0)
  const activeSlotRef = useRef<PlayerSlot>(0)
  const slotVideoIDs = useRef<[string | undefined, string | undefined]>([undefined, undefined])
  const slotGenerations = useRef<[number, number]>([0, 0])
  const switchesSinceRotation = useRef(0)
  const lastRotationAt = useRef(Date.now())
  const backgroundedAt = useRef<number>()
  const rotationPending = useRef(false)
  const [activeSlot, setActiveSlot] = useState<PlayerSlot>(0)
  const [playerEpoch, setPlayerEpoch] = useState(0)
  const [video, setVideo] = useState<VideoItem>()
  const [phase, setPhase] = useState<PlaybackPhase>("loading")
  const [dragOffset, setDragOffset] = useState(0)
  const [errorMessage, setErrorMessage] = useState("")
  const [heartVisible, setHeartVisible] = useState(false)
  const [heartScale, setHeartScale] = useState(0.35)
  const [heartOpacity, setHeartOpacity] = useState(0)
  const [heartOffsetY, setHeartOffsetY] = useState(0)
  const [heartRotation, setHeartRotation] = useState(-10)

  function playerAt(slot: PlayerSlot): AVPlayer {
    return playersRef.current[slot]
  }

  function currentPlayer(): AVPlayer {
    return playerAt(activeSlotRef.current)
  }

  function inactiveSlot(): PlayerSlot {
    return activeSlotRef.current === 0 ? 1 : 0
  }

  function configureSource(slot: PlayerSlot, item: VideoItem): boolean {
    const player = playerAt(slot)
    const generation = slotGenerations.current[slot] + 1
    slotGenerations.current[slot] = generation
    player.stop()
    installPlayerCallbacks(slot, generation)
    const accepted = player.setSource(item.url)
    slotVideoIDs.current[slot] = accepted ? item.id : undefined
    return accepted
  }

  function isCurrentSlotGeneration(slot: PlayerSlot, generation: number): boolean {
    return slotGenerations.current[slot] === generation
  }

  function installPlayerCallbacks(
    slot: PlayerSlot,
    generation: number,
    player: AVPlayer = playerAt(slot),
  ): void {
    player.onReadyToPlay = () => {
      if (!isCurrentSlotGeneration(slot, generation) || slot !== activeSlotRef.current) return
      if (!shouldPlayNow()) {
        if (!intendedPlaying.current) setPhase("paused")
      } else if (!player.play()) {
        setErrorMessage("视频已就绪，但自动播放失败")
        setPhase("error")
      }
    }
    player.onTimeControlStatusChanged = (status) => {
      if (!isCurrentSlotGeneration(slot, generation) || slot !== activeSlotRef.current) return
      if (status === TimeControlStatus.playing) {
        playbackFailureCount.current = 0
        setPhase("playing")
      } else if (status === TimeControlStatus.waitingToPlayAtSpecifiedRate && shouldPlayNow()) {
        setPhase("loading")
      } else if (status === TimeControlStatus.paused && !intendedPlaying.current) {
        setPhase("paused")
      }
    }
    player.onError = (message) => {
      if (!isCurrentSlotGeneration(slot, generation)) return
      if (slot !== activeSlotRef.current) {
        slotVideoIDs.current[slot] = undefined
        player.stop()
        console.warn(`下一条视频预热失败：${message}`)
        return
      }
      const failedItem = queue.snapshot().current
      if (failedItem && playbackFailureCount.current < 1) {
        playbackFailureCount.current += 1
        setPhase("loading")
        if (!configureSource(slot, failedItem)) {
          setErrorMessage("视频重新加载失败")
          setPhase("error")
        }
        return
      }
      void skipFailedVideo(message)
    }
  }

  function shouldPlayNow(): boolean {
    return intendedPlaying.current
      && !systemBlocked.current
      && !interrupted.current
      && scenePhaseRef.current === "active"
  }

  function closePlayer(): void {
    if (closing.current) return
    closing.current = true
    intendedPlaying.current = false
    tapArbiter.cancelPending()
    playersRef.current[0].pause()
    playersRef.current[1].pause()
    dismiss()
    // 播放器和队列的最终释放统一交给 useEffect cleanup，避免 dispose 后延迟 stop。
  }

  function cancelHeartFeedback(): void {
    heartGeneration.current += 1
    setHeartVisible(false)
    setHeartOpacity(0)
    setHeartScale(0.35)
    setHeartOffsetY(0)
    setHeartRotation(-10)
  }

  function pauseForSystem(): void {
    tapArbiter.cancelPending()
    cancelHeartFeedback()
    playersRef.current[0].pause()
    playersRef.current[1].pause()
  }

  async function resumePlaybackIfAllowed(): Promise<void> {
    if (!mounted.current || !shouldPlayNow() || phaseRef.current === "error") return
    await SharedAudioSession.setActive(true).catch((error) => {
      console.warn(`恢复音频会话失败：${String(error)}`)
    })
    if (!currentPlayer().play()) setPhase("loading")
    void fillUpcoming()
  }

  function describeError(error: unknown): string {
    if (error instanceof VideoProviderError) return error.message
    return error instanceof Error ? error.message : "视频加载失败"
  }

  function shouldRotatePlayers(): boolean {
    return rotationPending.current
      || switchesSinceRotation.current >= PLAYER_ROTATION_SWITCHES
      || Date.now() - lastRotationAt.current >= PLAYER_ROTATION_INTERVAL_MS
  }

  function markCompletedSwitch(): void {
    switchesSinceRotation.current += 1
    if (switchesSinceRotation.current >= PLAYER_ROTATION_SWITCHES
      || Date.now() - lastRotationAt.current >= PLAYER_ROTATION_INTERVAL_MS) {
      rotationPending.current = true
    }
  }

  function rotatePlayersFor(item: VideoItem): boolean {
    const oldPair = playersRef.current
    const candidate = makePlayerPair()
    const nextGeneration = slotGenerations.current[0] + 1

    // 候选播放器先完成 source 接受检查；失败时不改变当前播放器或队列状态。
    installPlayerCallbacks(0, nextGeneration, candidate[0])
    if (!candidate[0].setSource(item.url)) {
      releasePlayerPair(candidate)
      return false
    }

    playersRef.current = candidate
    activeSlotRef.current = 0
    slotVideoIDs.current = [item.id, undefined]
    slotGenerations.current = [nextGeneration, slotGenerations.current[1] + 1]
    playbackFailureCount.current = 0
    retiredPairs.current.push(oldPair)
    setActiveSlot(0)
    setPlayerEpoch((value) => value + 1)
    if (shouldPlayNow()) candidate[0].play()

    switchesSinceRotation.current = 0
    lastRotationAt.current = Date.now()
    rotationPending.current = false
    void fillUpcoming()
    return true
  }

  function rotateCurrentPlayerIfNeeded(): boolean {
    if (!shouldRotatePlayers()) return true
    const current = queue.snapshot().current
    if (!current) return true
    setPhase("loading")
    return rotatePlayersFor(current)
  }

  function prewarmNextVideo() {
    const next = queue.snapshot().upcoming[0]
    if (!next) return
    const slot = inactiveSlot()
    if (slotVideoIDs.current[slot] === next.id) return
    if (!configureSource(slot, next)) {
      console.warn("下一条视频媒体预热失败，将在切换时重新加载")
    }
  }

  async function fillUpcoming() {
    try {
      await queue.ensureUpcoming(2)
      if (!mounted.current) return
      prewarmNextVideo()
    } catch (error) {
      // 当前视频可播放时，后台预取失败不进入全屏错误态。
      console.warn(`待播队列预取失败：${describeError(error)}`)
    }
  }

  async function loadInitialOrRetry() {
    const generation = requestGeneration.current + 1
    requestGeneration.current = generation
    intendedPlaying.current = true
    setPhase("loading")
    setErrorMessage("")
    currentPlayer().stop()

    try {
      let item = await queue.initialize()
      if (!mounted.current || requestGeneration.current !== generation) return
      if (!configureSource(activeSlotRef.current, item)) {
        item = await queue.replaceCurrent()
        if (!mounted.current || requestGeneration.current !== generation) return
        if (!configureSource(activeSlotRef.current, item)) throw new Error("连续两个视频地址均无法打开")
      }
      playbackFailureCount.current = 0
      setVideo(item)
      void fillUpcoming()
    } catch (error) {
      if (!mounted.current || requestGeneration.current !== generation) return
      setErrorMessage(describeError(error))
      setPhase("error")
    }
  }

  phaseRef.current = phase

  async function skipFailedVideo(message: string): Promise<void> {
    if (switching.current || !mounted.current) return
    switching.current = true
    try {
      setPhase("loading")
      const target = await queue.moveNext()
      if (!mounted.current) return
      const oldSlot = activeSlotRef.current
      const targetSlot = inactiveSlot()
      playerAt(oldSlot).pause()
      if (slotVideoIDs.current[targetSlot] !== target.id && !configureSource(targetSlot, target)) {
        queue.rollbackMove("next")
        throw new Error("下一条视频也无法打开")
      }
      activeSlotRef.current = targetSlot
      setActiveSlot(targetSlot)
      setVideo(target)
      playbackFailureCount.current = 0
      markCompletedSwitch()
      if (shouldRotatePlayers()) {
        if (!rotatePlayersFor(target)) throw new Error("播放器资源轮换后无法打开视频")
      } else if (shouldPlayNow() && !playerAt(targetSlot).play()) {
        setPhase("loading")
      }
      void fillUpcoming()
    } catch (error) {
      if (!mounted.current) return
      setErrorMessage(`${message.length > 0 ? `播放失败：${message}` : "视频播放失败"}；${describeError(error)}`)
      setPhase("error")
    } finally {
      switching.current = false
    }
  }

  async function showHeartFeedback() {
    if (switching.current || phase === "error") return
    const generation = heartGeneration.current + 1
    heartGeneration.current = generation
    HapticFeedback.lightImpact()
    setHeartVisible(true)
    setHeartScale(0.35)
    setHeartOpacity(0)
    setHeartOffsetY(0)
    setHeartRotation(-10)
    await withAnimation(Animation.spring({ duration: 0.22, bounce: 0.4 }), () => {
      setHeartScale(1.18)
      setHeartOpacity(1)
      setHeartRotation(6)
    })
    if (!mounted.current || heartGeneration.current !== generation) return
    await new Promise<void>((resolve) => setTimeout(resolve, 180))
    if (!mounted.current || heartGeneration.current !== generation) return
    await withAnimation(Animation.easeOut(0.34), () => {
      setHeartScale(1)
      setHeartOpacity(0)
      setHeartOffsetY(-56)
      setHeartRotation(0)
    })
    if (mounted.current && heartGeneration.current === generation) setHeartVisible(false)
  }

  function togglePlayback() {
    if (phase === "error" || switching.current) return
    if (intendedPlaying.current) {
      intendedPlaying.current = false
      currentPlayer().pause()
      setPhase("paused")
    } else {
      intendedPlaying.current = true
      setPhase("loading")
      if (!currentPlayer().play()) {
        setErrorMessage("暂时无法继续播放")
        setPhase("error")
      }
    }
  }

  playbackActionRef.current = togglePlayback
  heartActionRef.current = () => { void showHeartFeedback() }
  const tapArbiter = useMemo(() => new TapArbiter({
    onSingleTap: () => playbackActionRef.current(),
    onDoubleTap: () => heartActionRef.current(),
  }), [])

  function canMovePrevious(): boolean {
    return queue.snapshot().history.length > 0
  }

  function updateDrag(translationX: number, translationY: number) {
    tapArbiter.cancelPending()
    if (switching.current || phase === "error" || !video) return
    if (Math.abs(translationX) > Math.abs(translationY)) {
      setDragOffset(0)
      return
    }

    // 下滑返回历史；没有历史时增加阻尼，明确表达边界。
    const resistance = translationY > 0 && !canMovePrevious() ? 0.18 : 1
    setDragOffset(translationY * resistance)
  }

  async function finishDrag(
    translationX: number,
    translationY: number,
    predictedY: number,
    velocityY: number,
    pageHeight: number,
  ) {
    if (switching.current || phase === "error" || !video) {
      setDragOffset(0)
      return
    }

    const decision = decideSwipe({
      translationX,
      translationY,
      predictedY,
      velocityY,
      pageHeight,
      hasPrevious: canMovePrevious(),
    })
    const wantsPrevious = decision === "previous"
    const wantsNext = decision === "next"

    if (!wantsPrevious && !wantsNext) {
      await withAnimation(Animation.interactiveSpring({ response: 0.28, dampingFraction: 0.86 }), () => {
        setDragOffset(0)
      })
      return
    }

    switching.current = true
    let queueMoved = false
    try {
      // 下一条通常已预取；若补位尚未完成，先拿到目标再让当前页离场，避免黑屏等待。
      const target = wantsPrevious ? queue.movePrevious() : await queue.moveNext()
      queueMoved = target !== undefined
      if (!target || !mounted.current) {
        await withAnimation(Animation.interactiveSpring({ response: 0.28, dampingFraction: 0.86 }), () => {
          setDragOffset(0)
        })
        return
      }

      const direction = wantsPrevious ? 1 : -1
      await withAnimation(Animation.easeOut(0.2), () => {
        setDragOffset(direction * pageHeight)
      })
      if (!mounted.current) return

      intendedPlaying.current = true
      setPhase("loading")
      const oldSlot = activeSlotRef.current
      const targetSlot = inactiveSlot()
      playerAt(oldSlot).pause()
      if (slotVideoIDs.current[targetSlot] !== target.id && !configureSource(targetSlot, target)) {
        throw new Error("播放器无法打开该视频地址")
      }
      activeSlotRef.current = targetSlot
      setActiveSlot(targetSlot)
      setVideo(target)
      // 预热槽可能已在非活动期间触发过 ready，切换后主动开始，避免等待一个不会重发的回调。
      playbackFailureCount.current = 0
      markCompletedSwitch()
      if (shouldRotatePlayers()) {
        if (!rotatePlayersFor(target)) throw new Error("播放器资源轮换后无法打开视频")
      } else if (shouldPlayNow() && !playerAt(targetSlot).play()) {
        setPhase("loading")
      }

      // 新页面从手势来向的反方向进入，形成连续的整页推送感。
      setDragOffset(-direction * pageHeight)
      await withAnimation(Animation.spring({ duration: 0.3, bounce: 0.05 }), () => {
        setDragOffset(0)
      })
      void fillUpcoming()
    } catch (error) {
      if (queueMoved) {
        const restored = queue.rollbackMove(wantsPrevious ? "previous" : "next")
        if (restored) setVideo(restored)
      }
      if (mounted.current) {
        setDragOffset(0)
        setErrorMessage(describeError(error))
        setPhase("error")
      }
    } finally {
      switching.current = false
    }
  }

  useEffect(() => {
    if (playerEpoch === 0) return
    const retired = retiredPairs.current.splice(0)
    for (const pair of retired) releasePlayerPair(pair)
  }, [playerEpoch])

  useEffect(() => {
    mounted.current = true
    let rotationTimer: ReturnType<typeof setTimeout> | undefined
    function scheduleRotation(): void {
      rotationTimer = setTimeout(() => {
        if (!mounted.current || closing.current) return
        rotationPending.current = true
        if (scenePhaseRef.current === "active" && !switching.current && phaseRef.current !== "error") {
          if (!rotateCurrentPlayerIfNeeded()) {
            setErrorMessage("定时刷新播放器资源失败")
            setPhase("error")
          }
        }
        scheduleRotation()
      }, PLAYER_ROTATION_INTERVAL_MS)
    }
    scheduleRotation()

    const sceneListener = (value: ScenePhase) => {
      scenePhaseRef.current = value
      if (value === "active") {
        systemBlocked.current = false
        const awaySince = backgroundedAt.current
        backgroundedAt.current = undefined
        if (awaySince !== undefined && Date.now() - awaySince >= BACKGROUND_ROTATION_THRESHOLD_MS) {
          rotationPending.current = true
        }
        if (rotationPending.current && !switching.current && phaseRef.current !== "error") {
          if (!rotateCurrentPlayerIfNeeded()) {
            setErrorMessage("后台返回后播放器资源刷新失败")
            setPhase("error")
            return
          }
        }
        void resumePlaybackIfAllowed()
      } else {
        if (backgroundedAt.current === undefined) backgroundedAt.current = Date.now()
        systemBlocked.current = true
        pauseForSystem()
      }
    }
    const interruptionListener = (type: AudioSessionInterruptionType) => {
      if (type === "began") {
        interrupted.current = true
        pauseForSystem()
      } else if (type === "ended") {
        interrupted.current = false
        void resumePlaybackIfAllowed()
      }
    }
    AppEvents.scenePhase.addListener(sceneListener)
    SharedAudioSession.addInterruptionListener(interruptionListener)
    SharedAudioSession.setCategory("playback", [])
      .then(() => SharedAudioSession.setActive(true))
      .catch((error) => console.warn(`音频会话配置失败：${String(error)}`))
    void loadInitialOrRetry()

    return () => {
      mounted.current = false
      requestGeneration.current += 1
      heartGeneration.current += 1
      if (rotationTimer !== undefined) clearTimeout(rotationTimer)
      AppEvents.scenePhase.removeListener(sceneListener)
      SharedAudioSession.removeInterruptionListener(interruptionListener)
      playersRef.current[0].stop()
      playersRef.current[1].stop()
      tapArbiter.dispose()
      queue.dispose()
      releasePlayerPair(playersRef.current)
      const retired = retiredPairs.current.splice(0)
      for (const pair of retired) releasePlayerPair(pair)
      SharedAudioSession.setActive(false, ["notifyOthersOnDeactivation"]).catch(() => {})
    }
  }, [])

  const feedback = phase === "error" ? (
    <VStack spacing={12} padding={24} frame={{ maxWidth: 320 }} background={{ style: "black", shape: "concentricRect" }} opacity={0.88}>
      <Image systemName="exclamationmark.triangle.fill" font={30} foregroundStyle="white" />
      <Text font={16} fontWeight="semibold" foregroundStyle="white">加载失败</Text>
      <Text font={13} foregroundStyle="white" multilineTextAlignment="center">{errorMessage}</Text>
      <Button title="重试" action={loadInitialOrRetry} buttonStyle="borderedProminent" />
    </VStack>
  ) : phase === "loading" ? (
    <VStack spacing={9} opacity={0.72}>
      <ProgressView progressViewStyle="circular" tint="white" />
      <Text font={13} fontWeight="medium" foregroundStyle="rgba(255,255,255,0.82)" shadow={{ color: "black", radius: 3, x: 0, y: 1 }}>正在加载视频…</Text>
    </VStack>
  ) : phase === "paused" ? (
    <Image systemName="play.fill" font={42} foregroundStyle="rgba(255,255,255,0.62)" shadow={{ color: "black", radius: 4, x: 0, y: 2 }} />
  ) : undefined

  return (
    <GeometryReader>
      {(proxy) => (
        <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }} background="black" ignoresSafeArea statusBarHidden persistentSystemOverlays="hidden">
          <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }} offset={{ x: 0, y: dragOffset }}>
            <AVPlayerView
              key={`player-${playerEpoch}-${activeSlot}`}
              player={playerAt(activeSlot)}
              pipStatus={pipStatus}
              allowsPictureInPicturePlayback={false}
              updatesNowPlayingInfoCenter={false}
              videoGravity="resizeAspectFill"
              frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
            />

            <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }}>
              <Rectangle
                fill="clear"
                contentShape="rect"
                frame={{
                  width: proxy.size.width,
                  height: Math.max(1, proxy.size.height - 190),
                }}
                offset={{ x: 0, y: 95 }}
                onTapGesture={() => { tapArbiter.registerTap() }}
                onDragGesture={{
                  minDistance: 8,
                  coordinateSpace: "global",
                  onChanged: (details) => updateDrag(details.translation.width, details.translation.height),
                  onEnded: (details) => {
                    void finishDrag(
                      details.translation.width,
                      details.translation.height,
                      details.predictedEndTranslation.height,
                      details.velocity.height,
                      proxy.size.height,
                    )
                  },
                }}
              />
              {feedback}
              {heartVisible ? (
                <Image
                  systemName="heart.fill"
                  font={104}
                  foregroundStyle="rgba(255,45,85,1)"
                  shadow={{ color: "black", radius: 14, x: 0, y: 5 }}
                  scaleEffect={heartScale}
                  opacity={heartOpacity}
                  offset={{ x: 0, y: heartOffsetY - 42 }}
                  rotationEffect={heartRotation}
                  allowsHitTesting={false}
                />
              ) : undefined}
            </ZStack>

          </ZStack>
          <PlaceholderOverlay source={video?.source ?? "今日养生"} onClose={closePlayer} />
        </ZStack>
      )}
    </GeometryReader>
  )
}
