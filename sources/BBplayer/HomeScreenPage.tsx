import {
  AbortController,
  Button,
  Image,
  Navigation,
  ProgressView,
  Rectangle,
  Script,
  Text,
  VStack,
  ZStack,
  useEffect,
  useRef,
  useState,
  fetch,
} from "scripting"
import { PlaceholderOverlay } from "./PlaceholderOverlay"
import { PlayerPage } from "./PlayerPage"

const PHOTO_ENDPOINTS = [
  "https://api.123402.xyz/xiuren/?type=json",
  "https://api.123402.xyz/images/?type=json",
] as const

interface PhotoAPIResponse {
  code?: number
  data?: {
    url?: string
    source?: string
  }
}

function validPhotoURL(value: unknown): value is string {
  if (typeof value !== "string") return false
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}

function cropToNineBySixteen(image: UIImage): UIImage {
  const targetRatio = 9 / 16
  const sourceRatio = image.width / image.height
  if (Math.abs(sourceRatio - targetRatio) < 0.001) return image

  if (sourceRatio > targetRatio) {
    const width = image.height * targetRatio
    return image.croppedTo({
      x: (image.width - width) / 2,
      y: 0,
      width,
      height: image.height,
    }) ?? image
  }

  const height = image.width / targetRatio
  return image.croppedTo({
    x: 0,
    y: (image.height - height) / 2,
    width: image.width,
    height,
  }) ?? image
}

export function HomeScreenPage() {
  const presenting = useRef(false)
  const mounted = useRef(true)
  const photoGeneration = useRef(0)
  const activeRequest = useRef<AbortController>()
  const previousPhotoURL = useRef("")
  const [isPresenting, setIsPresenting] = useState(false)
  const [photoURL, setPhotoURL] = useState("")
  const [photoImage, setPhotoImage] = useState<UIImage>()
  const [photoLoading, setPhotoLoading] = useState(true)

  async function refreshBackground() {
    const generation = photoGeneration.current + 1
    photoGeneration.current = generation
    activeRequest.current?.abort()
    const controller = new AbortController()
    activeRequest.current = controller
    setPhotoLoading(true)

    try {
      let lastError: unknown
      for (let attempt = 0; attempt < 2; attempt += 1) {
        const endpoint = PHOTO_ENDPOINTS[Math.floor(Math.random() * PHOTO_ENDPOINTS.length)]
        const separator = endpoint.includes("?") ? "&" : "?"
        try {
          const response = await fetch(`${endpoint}${separator}_=${Date.now()}-${attempt}`, {
            signal: controller.signal,
            headers: { Accept: "application/json" },
            timeout: 8,
            debugLabel: "首页随机写真",
          })
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          const payload = await response.json() as PhotoAPIResponse
          const nextURL = payload.code === 200 ? payload.data?.url : undefined
          if (!validPhotoURL(nextURL)) throw new Error("图片接口没有返回有效 HTTPS 地址")
          if (nextURL === previousPhotoURL.current && attempt === 0) continue
          const nextImage = await UIImage.fromURL(nextURL)
          if (!nextImage) throw new Error("写真图片下载或解码失败")
          if (!mounted.current || generation !== photoGeneration.current) return
          previousPhotoURL.current = nextURL
          setPhotoURL(nextURL)
          setPhotoImage(cropToNineBySixteen(nextImage))
          return
        } catch (error) {
          if (controller.signal.aborted) throw error
          lastError = error
        }
      }
      throw lastError ?? new Error("首页写真请求失败")
    } catch (error) {
      if (!controller.signal.aborted) console.warn(`首页写真加载失败：${String(error)}`)
    } finally {
      if (mounted.current && generation === photoGeneration.current) setPhotoLoading(false)
    }
  }

  async function openPlayer() {
    if (presenting.current) return
    presenting.current = true
    setIsPresenting(true)
    try {
      await Navigation.present({
        element: <PlayerPage />,
        modalPresentationStyle: "fullScreen",
      })
    } finally {
      presenting.current = false
      if (mounted.current) {
        setIsPresenting(false)
        void refreshBackground()
      }
    }
  }

  useEffect(() => {
    mounted.current = true
    void refreshBackground()
    const offHomeEvent = Script.onHomeTabEvent((event) => {
      if (event === "selected" || event === "reselected") void refreshBackground()
      if (event === "deselected" && !presenting.current) setIsPresenting(false)
    })
    return () => {
      mounted.current = false
      photoGeneration.current += 1
      activeRequest.current?.abort()
      offHomeEvent()
    }
  }, [])

  const photoPlaceholder = (
    <Rectangle
      fill={{
        stops: [
          { color: "rgba(43,48,55,1)", location: 0 },
          { color: "rgba(17,19,23,1)", location: 0.48 },
          { color: "rgba(0,0,0,1)", location: 1 },
        ],
        startPoint: "topLeading",
        endPoint: "bottomTrailing",
      }}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
    />
  )

  return (
    <ZStack
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      background="black"
      clipped
      statusBarHidden
    >
      <ZStack
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        background="black"
        clipped
        allowsHitTesting={false}
        ignoresSafeArea={{ regions: "container", edges: "all" }}
      >
        {photoImage ? (
          <Image
            image={photoImage}
            resizable
            aspectRatio={{ value: 9 / 16, contentMode: "fill" }}
            frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
            clipped
            allowsHitTesting={false}
          />
        ) : photoPlaceholder}
      </ZStack>

      <Button
        buttonStyle="plain"
        action={() => { void openPlayer() }}
        disabled={isPresenting}
      >
        <VStack spacing={12} frame={{ width: 260, height: 160 }} contentShape="rect">
          {photoLoading && !photoURL ? (
            <ProgressView progressViewStyle="circular" tint="white" />
          ) : (
            <Image
              systemName="play.fill"
              font={58}
              foregroundStyle="rgba(255,255,255,0.82)"
              shadow={{ color: "rgba(0,0,0,0.88)", radius: 8, x: 0, y: 3 }}
            />
          )}
          <Text
            font={14}
            fontWeight="semibold"
            foregroundStyle="rgba(255,255,255,0.9)"
            shadow={{ color: "black", radius: 4, x: 0, y: 1 }}
          >
            {isPresenting ? "正在打开…" : "轻触画面开启今日养生"}
          </Text>
        </VStack>
      </Button>

      <ZStack frame={{ maxWidth: "infinity", maxHeight: "infinity" }} allowsHitTesting={false}>
        <PlaceholderOverlay
          source="今日养生"
          onClose={() => { void openPlayer() }}
          homeMode
        />
      </ZStack>
    </ZStack>
  )
}
