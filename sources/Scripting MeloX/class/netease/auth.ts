import { authStore } from "../auth_store"
import { settings } from "../settings"
import { NeteaseAPIError } from "./client"
import { neteaseAPI } from "./api"

const LOGIN_URL = "https://music.163.com/m/login"
const LOGIN_TIMEOUT_MS = 5 * 60 * 1000
const SESSION_COOKIE_NAMES = new Set(["MUSIC_U", "MUSIC_A", "__csrf", "NMTID"])
let reLoginPromptAt = 0
let authGeneration = 0
let loginInFlight: Promise<{ ok: boolean; message: string }> | null = null
let reloginInFlight: Promise<boolean> | null = null
let activeLoginCancel: (() => void) | null = null

type WebCookie = {
  name?: string
  value?: string
  domain?: string
  path?: string
  expiresDate?: Date | null
}

function hasMusicU(header: string): boolean {
  return /(?:^|;\s*)MUSIC_U=[^;\s]+/.test(header)
}

function cookieArrayToHeader(cookies: WebCookie[]): string {
  const map = new Map<string, string>()
  for (const cookie of cookies) {
    if (!cookie.name) continue
    const value = cookie.value ?? ""
    // Never let a stale empty duplicate erase a usable session value.
    if (value || !map.has(cookie.name)) map.set(cookie.name, value)
  }
  return Array.from(map.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join("; ")
}

function expiresAt(cookie: WebCookie): number | null {
  if (cookie.expiresDate == null) return null
  const value = cookie.expiresDate.getTime()
  return Number.isFinite(value) ? value : Number.NaN
}

function pathMatches(requestPath: string, cookiePath: string): boolean {
  if (requestPath === cookiePath) return true
  if (!requestPath.startsWith(cookiePath)) return false
  return cookiePath.endsWith("/") || requestPath.charAt(cookiePath.length) === "/"
}

function domainMatches(cookie: WebCookie, host: string): boolean {
  const domain = (cookie.domain ?? "").replace(/^\./, "").replace(/\.$/, "").toLowerCase()
  if (!domain || (domain !== "163.com" && !domain.endsWith(".163.com"))) return false
  return host === domain || host.endsWith(`.${domain}`)
}

function cookieMatches(cookie: WebCookie, host: string, path: string, now: number): boolean {
  const expiry = expiresAt(cookie)
  return (
    domainMatches(cookie, host) &&
    pathMatches(path, cookie.path || "/") &&
    (expiry == null || (Number.isFinite(expiry) && expiry > now))
  )
}

function usableScopedCookie(cookie: WebCookie, now: number): boolean {
  const expiry = expiresAt(cookie)
  return expiry == null || (Number.isFinite(expiry) && expiry > now)
}

function chooseCookies(cookies: WebCookie[]): WebCookie[] {
  const sorted = [...cookies].sort((a, b) => {
    const pathDelta = (b.path || "/").length - (a.path || "/").length
    if (pathDelta) return pathDelta
    return (b.domain || "").length - (a.domain || "").length
  })
  const seen = new Set<string>()
  return sorted.filter((cookie) => {
    const name = cookie.name ?? ""
    if (!name || seen.has(name) || !cookie.value) return false
    seen.add(name)
    return true
  })
}

function sanitizeCandidateCookie(raw: string): string | null {
  const text = raw.trim()
  if (!text || /[\r\n\0]/.test(text)) return null
  if (!text.includes("=")) {
    return /^[A-Za-z0-9+/_-]{40,}$/.test(text) ? `MUSIC_U=${text}` : null
  }
  const pairs: string[] = []
  for (const rawPair of text.split(";")) {
    const pair = rawPair.trim()
    if (!pair) continue
    const index = pair.indexOf("=")
    if (index <= 0) return null
    const name = pair.slice(0, index).trim()
    const value = pair.slice(index + 1).trim()
    if (
      !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name) ||
      /[\x00-\x20\x7f;,"\\]/.test(value) ||
      value.length > 4096
    ) return null
    if (!SESSION_COOKIE_NAMES.has(name)) continue
    if (pairs.some((item) => item.startsWith(`${name}=`))) return null
    pairs.push(`${name}=${value}`)
  }
  return pairs.some((item) => item.startsWith("MUSIC_U=")) ? pairs.join("; ") : null
}

async function collectWebCookies(webView: WebViewController): Promise<string> {
  const [music, api, all] = await Promise.all([
    webView.getCookies("https://music.163.com/"),
    webView.getCookies("https://interface.music.163.com/eapi/"),
    webView.getAllCookies(),
  ])
  const now = Date.now()
  const allowed = (cookie: WebCookie) => SESSION_COOKIE_NAMES.has(cookie.name ?? "")
  // Scoped reads already apply WebKit's host-only/domain/path rules. getAll is
  // used only when it carries a verifiable Domain; empty-domain entries have no
  // trustworthy source host and are never promoted across hosts.
  const apiCandidates = chooseCookies([
    ...api.filter((cookie) => allowed(cookie) && usableScopedCookie(cookie, now)),
    ...all.filter(
      (cookie) =>
        allowed(cookie) &&
        cookieMatches(cookie, "interface.music.163.com", "/eapi/", now),
    ),
  ])
  const apiNames = new Set(apiCandidates.map((cookie) => cookie.name))
  const musicCandidates = chooseCookies([
    ...music.filter((cookie) => allowed(cookie) && usableScopedCookie(cookie, now)),
    ...all.filter(
      (cookie) => allowed(cookie) && cookieMatches(cookie, "music.163.com", "/", now),
    ),
  ])
  const apiMusicU = apiCandidates.find((cookie) => cookie.name === "MUSIC_U")?.value
  const musicMusicU = musicCandidates.find((cookie) => cookie.name === "MUSIC_U")?.value
  if (apiMusicU && musicMusicU && apiMusicU !== musicMusicU) {
    throw new Error("检测到不同域的登录 Cookie 冲突，请关闭登录页后重试")
  }
  const loginFallback = musicCandidates.filter((cookie) => !apiNames.has(cookie.name))
  return cookieArrayToHeader([...loginFallback, ...apiCandidates])
}

async function runLoginWithWebView(): Promise<{ ok: boolean; message: string }> {
  const operation = ++authGeneration
  const authBaseline = await authStore.snapshot()
  const webView = new WebViewController({ ephemeral: true })
  let finished = false
  let timedOut = false
  let pollTask: Promise<void> | null = null
  let timeoutTimer: ReturnType<typeof setTimeout> | null = null
  let loadTimer: ReturnType<typeof setTimeout> | null = null
  let presentFallbackTimer: ReturnType<typeof setTimeout> | null = null
  let detectedHeader: string | null = null
  activeLoginCancel = () => {
    if (finished) return
    finished = true
    try {
      webView.dismiss()
    } catch {
      // ignore
    }
  }
  try {
    await Promise.race([
      webView.loadURL(LOGIN_URL),
      new Promise<never>((_, reject) => {
        loadTimer = setTimeout(() => reject(new Error("登录页加载超时")), 30000)
      }),
    ])
    if (loadTimer) clearTimeout(loadTimer)
    loadTimer = null
    if (finished || operation !== authGeneration) {
      return { ok: false, message: "登录操作已被取消" }
    }
    const presentPromise = webView.present({
      fullscreen: true,
      navigationTitle: "网易云登录",
    })
    timeoutTimer = setTimeout(() => {
      if (finished) return
      timedOut = true
      finished = true
      try {
        webView.dismiss()
      } catch {
        // ignore
      }
    }, LOGIN_TIMEOUT_MS)
    let detectedCount = 0
    pollTask = (async () => {
      while (!finished) {
        if (operation !== authGeneration) {
          finished = true
          try {
            webView.dismiss()
          } catch {
            // ignore
          }
          break
        }
        try {
          const header = await collectWebCookies(webView)
          detectedCount = header && hasMusicU(header) ? detectedCount + 1 : 0
          // Require two consecutive complete reads so companion cookies have
          // time to settle before the login page closes itself.
          if (!finished && detectedCount >= 2) {
            detectedHeader = header
            finished = true
            webView.dismiss()
            break
          }
        } catch {
          detectedCount = 0
          // The WebView can briefly reject cookie reads during navigation.
        }
        if (!finished) await new Promise<void>((resolve) => setTimeout(resolve, 500))
      }
    })()
    await Promise.race([
      presentPromise,
      new Promise<void>((resolve) => {
        presentFallbackTimer = setTimeout(() => {
          if (!finished) {
            timedOut = true
            finished = true
            try {
              webView.dismiss()
            } catch {
              // ignore
            }
          }
          resolve()
        }, LOGIN_TIMEOUT_MS + 1000)
      }),
    ])
    finished = true
    if (timedOut) return { ok: false, message: "登录超时，请重试" }
    await Promise.race([
      pollTask,
      new Promise<void>((resolve) => setTimeout(resolve, 3000)),
    ])
    if (operation !== authGeneration) return { ok: false, message: "登录操作已被取消" }

    const header = detectedHeader ?? await Promise.race([
      collectWebCookies(webView),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
    ])
    if (!header || !hasMusicU(header)) {
      return { ok: false, message: "未检测到 MUSIC_U，请完成登录后再关闭页面" }
    }
    const profile = await neteaseAPI.accountProfile(header)
    if (operation !== authGeneration) return { ok: false, message: "登录操作已被取消" }
    const committed = await authStore.commitLogin(header, profile, authBaseline.token)
    if (!committed) {
      return { ok: false, message: "登录状态已被更新，本次结果未保存" }
    }
    return { ok: true, message: `已登录：${profile.nickname}` }
  } catch (error) {
    return { ok: false, message: String(error) }
  } finally {
    finished = true
    if (loadTimer) clearTimeout(loadTimer)
    if (timeoutTimer) clearTimeout(timeoutTimer)
    if (presentFallbackTimer) clearTimeout(presentFallbackTimer)
    activeLoginCancel = null
    try {
      webView.dispose()
    } catch {
      // ignore
    }
    // Do not await a WebKit cookie read that failed to settle after dispose;
    // the task owns its catch path and can no longer mutate state (`finished`).
    if (pollTask) void pollTask.catch(() => {})
  }
}

export async function loginWithWebView(): Promise<{ ok: boolean; message: string }> {
  if (loginInFlight) return loginInFlight
  const task = runLoginWithWebView()
  loginInFlight = task
  try {
    return await task
  } finally {
    if (loginInFlight === task) loginInFlight = null
  }
}

export async function saveCookieManually(cookie: string): Promise<{ ok: boolean; message: string }> {
  const text = sanitizeCandidateCookie(cookie)
  if (!text) return { ok: false, message: "Cookie 格式无效，且不能包含换行或控制字符" }
  const operation = ++authGeneration
  const authBaseline = await authStore.snapshot()
  try {
    const profile = await neteaseAPI.accountProfile(text)
    if (operation !== authGeneration) return { ok: false, message: "登录操作已被取消" }
    const committed = await authStore.commitLogin(text, profile, authBaseline.token)
    if (!committed) {
      return { ok: false, message: "登录状态已被更新，本次结果未保存" }
    }
    return { ok: true, message: `已登录：${profile.nickname}` }
  } catch (error) {
    return { ok: false, message: `Cookie 验证失败：${error}` }
  }
}

export async function refreshProfile(): Promise<string> {
  const operation = authGeneration
  const snapshot = await authStore.snapshot()
  if (!snapshot.loggedIn) return "未登录"
  const profile = await neteaseAPI.accountProfile(snapshot.cookie)
  if (operation !== authGeneration) throw new Error("登录状态已变化")
  if (!await authStore.updateProfile(profile, snapshot.token)) throw new Error("登录状态已变化")
  return profile.nickname
}

export async function logout(): Promise<void> {
  authGeneration++
  activeLoginCancel?.()
  await authStore.logout()
}

export function isAuthError(error: unknown): boolean {
  if (error instanceof NeteaseAPIError) {
    if (error.statusCode === 301 || error.statusCode === 302) return true
  }
  const raw = String(error ?? "")
  return (
    raw.includes("需要登录") ||
    raw.includes("未登录") ||
    raw.includes("登录状态失效") ||
    raw.includes("code 301") ||
    raw.includes("code 302") ||
    raw.toLowerCase().includes("login")
  )
}

/** Soft-check: cookie present but profile no longer valid. */
export async function validateLoginSession(): Promise<{
  ok: boolean
  nickname?: string
  expired: boolean
}> {
  const operation = authGeneration
  const snapshot = await authStore.snapshot()
  if (!snapshot.loggedIn) return { ok: false, expired: false }
  try {
    const profile = await neteaseAPI.accountProfile(snapshot.cookie)
    if (operation !== authGeneration) return { ok: false, expired: false }
    if (!await authStore.updateProfile(profile, snapshot.token)) return { ok: false, expired: false }
    return { ok: true, nickname: profile.nickname, expired: false }
  } catch (error) {
    if (isAuthError(error)) {
      if (operation === authGeneration) {
        await authStore.updateProfile(null, snapshot.token)
      }
      return { ok: false, expired: true }
    }
    return { ok: false, expired: false }
  }
}

/**
 * If the error looks like an expired session, prompt once (debounced)
 * and offer the web login flow.
 */
async function runReloginPrompt(
  error?: unknown,
  reason = "登录已失效，云歌单/会员内容可能无法使用。",
  options: { force?: boolean } = {},
): Promise<boolean> {
  if (error && !isAuthError(error) && !options.force) return false

  const now = Date.now()
  if (!options.force && now - reLoginPromptAt < 8000) return false
  reLoginPromptAt = now

  const ok = await Dialog.confirm({
    title: settings.isLoggedIn() ? "需要重新登录" : "需要登录",
    message: reason,
    confirmLabel: "去登录",
    cancelLabel: "稍后",
  })
  if (!ok) return false

  const result = await loginWithWebView()
  await Dialog.alert({
    title: result.ok ? "登录成功" : "登录失败",
    message: result.message,
  })
  return result.ok
}

export async function promptReloginIfNeeded(
  error?: unknown,
  reason?: string,
  options: { force?: boolean } = {},
): Promise<boolean> {
  if (reloginInFlight) return reloginInFlight
  const task = runReloginPrompt(error, reason, options)
  reloginInFlight = task
  try {
    return await task
  } finally {
    if (reloginInFlight === task) reloginInFlight = null
  }
}
