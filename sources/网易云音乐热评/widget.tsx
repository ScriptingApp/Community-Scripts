// File: widget.tsx
import { Widget, VStack, HStack, Image, Text } from "scripting"

/* ==================== 类型 ==================== */
type APIResp = {
  code?: number
  img?: string
  song?: string
  songer?: string
  url?: string
  msg?: string
  from?: string
}

type Params = {
  id?: string | number
  /**
   * 可选：强制配色预览
   * "light" 固定浅色背景
   * "dark"  固定深色背景
   * 不传则跟随系统并自动切换
   */
  theme?: "light" | "dark"
}

/**
 * 用于在组件 props 里传颜色（可以是固定色，也可以是 {light, dark} 动态色）
 */
type ThemeStyle = string | { light: string; dark: string }

/* ==================== 配色（仅保留明/暗） ==================== */
/**
 * 🎨 主题主背景
 *
 * 修改下面两个常量即可换全局主视觉
 */
const LIGHT_BASE_COLOR = "#354440" // 浅色模式背景
const DARK_BASE_COLOR  = "#403536" // 深色模式背景

/* ✅ 贴你的 Base64 封面（data:image/...;base64,...） */
const YOUR_FALLBACK_IMAGE_DATA_URL = "data:image/png;base64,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" // TODO: 在此粘贴

/* 超时设置（毫秒） */
const FETCH_DEADLINE_MS = 1500         // 图片可用性探测超时
const API_DEADLINE_MS   = 1800         // 接口请求超时（防止预览卡住）

/* ==================== 通用工具 ==================== */
function withTimeout<T>(p: Promise<T>, ms: number, onTimeout: () => T): Promise<T> {
  return new Promise<T>((resolve) => {
    let settled = false
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true
        try { resolve(onTimeout()) } catch { resolve(onTimeout()) }
      }
    }, ms)
    p.then((v) => {
      if (!settled) {
        settled = true
        clearTimeout(timer)
        resolve(v)
      }
    }).catch(() => {
      if (!settled) {
        settled = true
        clearTimeout(timer)
        resolve(onTimeout())
      }
    })
  })
}

/* ==================== 外观 & 参数解析 ==================== */
/**
 * 解析参数，只负责两件事：
 *   - 读出 id
 *   - 看看用户有没有强制指定 theme（light/dark）
 *
 * 如果没有强制 theme，我们后续会使用“动态颜色样式”，
 * 让系统在浅色/深色切换时自动更新，不需要重新跑脚本。
 */
function resolveParams(): { id: string; forcedScheme?: "light" | "dark" } {
  const raw = Widget.parameter?.trim()
  let id = "1887917182"
  let forcedScheme: "light" | "dark" | undefined = undefined

  if (raw && raw.length > 0) {
    try {
      const p = JSON.parse(raw) as Params

      // 允许用户手动锁定主题（方便你测试浅色/深色）
      if (p.theme === "light" || p.theme === "dark") {
        forcedScheme = p.theme
      }

      // 处理 id
      if (typeof p.id === "number") {
        id = String(p.id)
      } else if (typeof p.id === "string" && p.id.trim()) {
        id = p.id.trim()
      }

    } catch {
      // 非 JSON，直接当作 id
      id = raw
    }
  }

  return { id, forcedScheme }
}

/* ==================== 颜色与可读性 ==================== */
function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace("#","").slice(0,6)
  return [
    parseInt(m.slice(0,2),16),
    parseInt(m.slice(2,4),16),
    parseInt(m.slice(4,6),16)
  ]
}

function relativeLuminance(hex: string): number {
  const [r,g,b] = hexToRgb(hex)
  const lin = (c:number) => {
    const x = c/255
    return x <= 0.03928
      ? x/12.92
      : Math.pow((x+0.055)/1.055, 2.4)
  }
  return 0.2126*lin(r) + 0.7152*lin(g) + 0.0722*lin(b)
}

function pickTextColors(bgHex: string): { primary: string; secondary: string } {
  const L = relativeLuminance(bgHex)
  if (L < 0.4) {
    return { primary: "#FFFFFF", secondary: "#D7DBE0" }
  }
  return { primary: "#111111", secondary: "#555555" }
}

/**
 * 根据我们定义的浅色/深色背景，提前算好文本主色、副色，
 * 这样我们就可以给 Text.foregroundStyle 传“动态颜色对象”。
 */
const LIGHT_TEXT_COLORS = pickTextColors(LIGHT_BASE_COLOR)
const DARK_TEXT_COLORS  = pickTextColors(DARK_BASE_COLOR)

const DYNAMIC_BG_STYLE: ThemeStyle = {
  light: LIGHT_BASE_COLOR,
  dark: DARK_BASE_COLOR,
}

const DYNAMIC_PRIMARY_TEXT_STYLE: ThemeStyle = {
  light: LIGHT_TEXT_COLORS.primary,
  dark: DARK_TEXT_COLORS.primary,
}

const DYNAMIC_SECONDARY_TEXT_STYLE: ThemeStyle = {
  light: LIGHT_TEXT_COLORS.secondary,
  dark: DARK_TEXT_COLORS.secondary,
}

/* ==================== 网络 ==================== */
async function fetchHotComment(id: string): Promise<APIResp> {
  const url = `https://api.suol.cc/v1/zs_wyrp.php?id=${encodeURIComponent(id)}`
  const resp = await fetch(url)
  return await resp.json() as APIResp
}

async function tryLoadImage(url?: string): Promise<boolean> {
  if (!url) return false
  try {
    const r = await fetch(url, { method: "GET" })
    const ok = (r as any)?.ok === true
    const ct = (r as any)?.headers?.get?.("content-type") || ""
    return ok && ct.startsWith("image/")
  } catch {
    return false
  }
}

/* ==================== 视图组件 ==================== */
/**
 * CoverBox
 * 外层容器一开始就是圆角 + clipped
 */
function CoverBox({
  url,
  size = 96,
  radius = 20
}: {
  url?: string
  size?: number
  radius?: number
}) {
  return (
    <VStack
      frame={{ width: size, height: size }}
      clipShape={{
        type: "rect",
        cornerRadius: radius
      }}
      clipped
    >
      {url && url.length > 0 ? (
        <Image
          imageUrl={url}
          resizable
          contentMode="fill"
          frame={{ width: "infinity", height: "infinity" }}
          renderingMode="original"
        />
      ) : (
        <VStack
          frame={{ width: "infinity", height: "infinity" }}
          background="#00000022"
        />
      )}
    </VStack>
  )
}

/**
 * 右侧三行（歌评+歌手+来源）
 * 现在支持自定义行数上限：大组件放更多行
 */
function RightThreeLines({
  msg,
  song,
  songer,
  from,
  primaryStyle,
  secondaryStyle,
  msgLineLimit
}: {
  msg: string
  song: string
  songer: string
  from?: string
  primaryStyle: ThemeStyle
  secondaryStyle: ThemeStyle
  msgLineLimit: number
}) {
  return (
    <VStack spacing={6} alignment="trailing" frame={{ maxWidth: "infinity" }}>
      <Text
        font="headline"
        lineLimit={msgLineLimit}
        truncationMode="tail"
        foregroundStyle={primaryStyle}
      >
        {msg}
      </Text>

      {from ? (
        <Text
          font="subheadline"
          foregroundStyle={secondaryStyle}
          lineLimit={1}
          truncationMode="tail"
        >
          {from}
        </Text>
      ) : null}

      <Text
        font="subheadline"
        foregroundStyle={secondaryStyle}
        lineLimit={1}
        truncationMode="tail"
      >
        {`${song} - ${songer}`}
      </Text>
    </VStack>
  )
}

function Layout({
  bgStyle,
  coverUrl,
  msg,
  song,
  songer,
  from,
  primaryStyle,
  secondaryStyle,
  msgLineLimit
}: {
  bgStyle: ThemeStyle
  coverUrl?: string
  msg: string
  song: string
  songer: string
  from?: string
  primaryStyle: ThemeStyle
  secondaryStyle: ThemeStyle
  msgLineLimit: number
}) {
  const coverSize = 96
  return (
    <VStack
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      background={bgStyle}
      ignoresSafeArea
    >
      <VStack
        padding={{ top: 12, bottom: 12, leading: 14, trailing: 14 }}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      >
        <HStack spacing={12} alignment="center" frame={{ maxWidth: "infinity" }}>
          <CoverBox url={coverUrl} size={coverSize} radius={20} />
          <RightThreeLines
            msg={msg}
            song={song}
            songer={songer}
            from={from}
            primaryStyle={primaryStyle}
            secondaryStyle={secondaryStyle}
            msgLineLimit={msgLineLimit}
          />
        </HStack>
      </VStack>
    </VStack>
  )
}

/* ==================== 帮助函数：大组件行数 ==================== */
/**
 * Widget.family:
 *  - "systemSmall"   小组件
 *  - "systemMedium"  中组件
 *  - "systemLarge"   大组件
 *  ...（锁屏还有 accessory 系列）
 *
 * 我们用它来决定 msg 的行数 (大组件放更多文字)。
 */
function getMsgLineLimit(): number {
  const fam = (Widget as any).family
  if (fam === "systemLarge") {
    return 10 // 大组件，多给点内容
  }
  return 3 // 小/中组件保持原样
}

/* ==================== 运行（单文件版） ==================== */
async function run() {
  // 解析参数
  const { id, forcedScheme } = resolveParams()

  // 先准备文案默认
  let msg = "暂无热评"
  let song = "未知歌曲"
  let songer = "未知歌手"
  let from: string | undefined = undefined
  let apiImg: string | undefined

  // 接口请求加超时，避免预览阻塞
  try {
    const json = await withTimeout(
      fetchHotComment(id),
      API_DEADLINE_MS,
      () => ({} as APIResp)
    )
    if (json && json.code === 200) {
      apiImg = json.img
      song = json.song || song
      songer = json.songer || songer
      msg = json.msg || msg
      from = json.from || ""
    }
  } catch {
    // 静默失败，走回退
  }

  // 选择封面图：先优先接口图，失败就 fallback base64
  const coverUrl = await withTimeout(
    (async () => {
      const ok = await withTimeout(
        tryLoadImage(apiImg),
        FETCH_DEADLINE_MS,
        () => false
      )
      if (ok) return apiImg as string
      const hasLocal = YOUR_FALLBACK_IMAGE_DATA_URL.startsWith("data:image")
      return hasLocal ? YOUR_FALLBACK_IMAGE_DATA_URL : ""
    })(),
    FETCH_DEADLINE_MS + 200,
    () => (
      YOUR_FALLBACK_IMAGE_DATA_URL.startsWith("data:image")
        ? YOUR_FALLBACK_IMAGE_DATA_URL
        : ""
    )
  )

  // ================== 明暗主题处理 ==================
  //
  // 情况1：用户没有传 theme（正常上桌面用）
  //   -> 使用 DynamicShapeStyle：{ light: ..., dark: ... }
  //      这种样式会自动随系统浅/深色切换而变化，
  //      不需要脚本重新执行。
  //
  // 情况2：用户传了 theme:"light"/"dark"（预览/强制）
  //   -> 使用固定颜色，锁死在那个模式，方便开发
  //
  let bgStyle: ThemeStyle
  let primaryStyle: ThemeStyle
  let secondaryStyle: ThemeStyle

  if (forcedScheme === "light" || forcedScheme === "dark") {
    const isDark = forcedScheme === "dark"

    bgStyle = isDark ? DARK_BASE_COLOR : LIGHT_BASE_COLOR
    primaryStyle = isDark
      ? DARK_TEXT_COLORS.primary
      : LIGHT_TEXT_COLORS.primary
    secondaryStyle = isDark
      ? DARK_TEXT_COLORS.secondary
      : LIGHT_TEXT_COLORS.secondary
  } else {
    // 动态跟随系统
    bgStyle = DYNAMIC_BG_STYLE
    primaryStyle = DYNAMIC_PRIMARY_TEXT_STYLE
    secondaryStyle = DYNAMIC_SECONDARY_TEXT_STYLE
  }

  // 根据小/中/大组件，决定 msg 最大行数
  const msgLineLimit = getMsgLineLimit()

  // 一次性渲染
  Widget.present(
    <Layout
      bgStyle={bgStyle}
      coverUrl={coverUrl}
      msg={msg}
      song={song}
      songer={songer}
      from={from}
      primaryStyle={primaryStyle}
      secondaryStyle={secondaryStyle}
      msgLineLimit={msgLineLimit}
    />
  )
}

run()
