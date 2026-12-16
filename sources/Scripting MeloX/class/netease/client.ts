import { fetch } from "scripting"
import { aesCbcEncrypt, aesEcbEncrypt, md5Hex, randomString, toBase64, toHexUpper } from "./aes"
import { rsaEncryptWeapiSecret } from "./rsa"
import { authStore } from "../auth_store"
import { settings } from "../settings"

export class NeteaseAPIError extends Error {
  statusCode?: number
  constructor(message: string, statusCode?: number) {
    super(message)
    this.name = "NeteaseAPIError"
    this.statusCode = statusCode
  }
}

/** Only endpoint/protocol mismatch may try an alternate endpoint. */
export function isCompatibilityError(error: unknown): boolean {
  if (!(error instanceof NeteaseAPIError)) return false
  return error.statusCode === 400 || error.statusCode === 404
}

const AUTH_COOKIE_NAMES = new Set(["MUSIC_U", "MUSIC_A", "__csrf", "NMTID"])
const COOKIE_VALUE_PATTERN = /^[\x21-\x2B\x2D-\x3A\x3C-\x7E]+$/

function parseCookieString(raw: string): Record<string, string> {
  const text = raw.trim()
  if (!text || !text.includes("=")) return {}
  const result: Record<string, string> = {}
  for (const pair of text.split(";")) {
    const idx = pair.indexOf("=")
    if (idx <= 0) continue
    const key = pair.slice(0, idx).trim()
    const value = pair.slice(idx + 1).trim()
    if (AUTH_COOKIE_NAMES.has(key) && value && COOKIE_VALUE_PATTERN.test(value)) result[key] = value
  }
  return result
}

function encodeURIComponentStrict(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) =>
    `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  )
}

function stableValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stableValue)
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>
    const result: Record<string, unknown> = {}
    for (const key of Object.keys(source).sort()) result[key] = stableValue(source[key])
    return result
  }
  return value
}

function sortedJson(obj: Record<string, unknown>): string {
  return JSON.stringify(stableValue(obj))
}

function formBody(form: Record<string, string>): string {
  return Object.entries(form)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&")
}

class NeteaseClient {
  private deviceId = randomString(52, "0123456789ABCDEF")
  private wnmcid = `${randomString(6, "abcdefghijklmnopqrstuvwxyz")}.${Date.now()}.01.0`

  private cookieValues(rawCookie = settings.getCookie()): Record<string, string> {
    return parseCookieString(rawCookie)
  }

  private csrfToken(rawCookie?: string): string {
    return this.cookieValues(rawCookie)["__csrf"] ?? ""
  }

  private cookieHeader(rawCookie?: string): string {
    return Object.entries(this.cookieValues(rawCookie))
      .filter(([key, value]) => AUTH_COOKIE_NAMES.has(key) && COOKIE_VALUE_PATTERN.test(value))
      .map(([k, v]) => `${k}=${v}`)
      .join("; ")
  }

  private weapiCookieHeader(uri: string, rawCookie?: string): string {
    const values = { ...this.cookieValues(rawCookie) }
    const nuid = randomString(32, "0123456789abcdef")
    values["__remember_me"] = "true"
    values["ntes_kaola_ad"] = "1"
    values["_ntes_nuid"] = values["_ntes_nuid"] ?? nuid
    values["_ntes_nnid"] = values["_ntes_nnid"] ?? `${nuid},${Date.now()}`
    values["WNMCID"] = values["WNMCID"] ?? this.wnmcid
    values["WEVNSM"] = values["WEVNSM"] ?? "1.0.0"
    values["osver"] = values["osver"] ?? "Microsoft-Windows-10-Professional-build-19045-64bit"
    values["deviceId"] = values["deviceId"] ?? this.deviceId
    values["os"] = values["os"] ?? "pc"
    values["channel"] = values["channel"] ?? "netease"
    values["appver"] = values["appver"] ?? "3.1.17.204416"
    if (!uri.includes("login")) {
      values["NMTID"] = randomString(32, "0123456789abcdef")
    }
    return Object.keys(values)
      .sort()
      .map((k) => `${encodeURIComponentStrict(k)}=${encodeURIComponentStrict(values[k])}`)
      .join("; ")
  }

  private eapiHeader(
    authenticated: boolean,
    rawCookie?: string,
    osProfile?: "ios" | "osx",
  ): Record<string, string> {
    const values = this.cookieValues(rawCookie)
    // The playback log endpoint only accepts a desktop client profile; an
    // iPhone profile is silently dropped server-side.
    if (osProfile === "osx") {
      return {
        osver: values["osver"] ?? "15.3",
        deviceId: values["deviceId"] ?? this.deviceId,
        os: "osx",
        appver: values["appver"] ?? "2.5.6",
        channel: values["channel"] ?? "netease",
        requestId: `${Date.now()}_${randomString(4, "0123456789")}`,
        __csrf: this.csrfToken(rawCookie),
        ...(values["MUSIC_U"] ? { MUSIC_U: values["MUSIC_U"] } : {}),
      }
    }
    const header: Record<string, string> = authenticated
      ? {
          osver: values["osver"] ?? "16.2",
          deviceId: values["deviceId"] ?? this.deviceId,
          os: values["os"] ?? "iPhone OS",
          appver: values["appver"] ?? "9.0.90",
          versioncode: values["versioncode"] ?? "140",
          mobilename: values["mobilename"] ?? "",
          buildver: values["buildver"] ?? String(Math.floor(Date.now() / 1000)),
          resolution: values["resolution"] ?? "1920x1080",
          __csrf: this.csrfToken(rawCookie),
          channel: values["channel"] ?? "distribution",
          requestId: `${Date.now()}_${randomString(4, "0123456789")}`,
        }
      : {
          os: "ios",
          appver: "9.0.90",
          osver: "18.0",
          buildver: String(Math.floor(Date.now() / 1000)),
          channel: "distribution",
          requestId: `${Date.now()}_0000`,
          __csrf: this.csrfToken(rawCookie),
        }
    if (values["MUSIC_U"]) header["MUSIC_U"] = values["MUSIC_U"]
    return header
  }

  private async send(
    url: string,
    form: Record<string, string>,
    options: {
      userAgent?: string
      referer?: string
      cookie?: string
    } = {},
  ): Promise<any> {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          options.userAgent ??
          "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
        ...(options.referer ? { Referer: options.referer } : {}),
        Cookie: options.cookie ?? "",
      },
      body: formBody(form),
    })

    if (!response.ok) {
      throw new NeteaseAPIError(`HTTP ${response.status}`, response.status)
    }

    const text = await response.text()
    if (!text) {
      throw new NeteaseAPIError("Empty response", response.status)
    }

    let json: any
    try {
      json = JSON.parse(text)
    } catch {
      throw new NeteaseAPIError(`Invalid JSON: ${text.slice(0, 120)}`)
    }

    const rawCode = json.code
    const code =
      typeof rawCode === "number"
        ? rawCode
        : typeof rawCode === "string" && /^\d+$/.test(rawCode)
          ? Number(rawCode)
          : undefined
    if (code != null && code !== 200) {
      const message = json.message || json.msg || `code ${code}`
      if (code === 301 || code === 302) {
        throw new NeteaseAPIError("需要登录", code)
      }
      throw new NeteaseAPIError(String(message), code)
    }
    return json
  }

  async eapi(
    uri: string,
    data: Record<string, unknown> = {},
    options: {
      authenticated?: boolean
      domain?: string
      cookieOverride?: string
      /** Client profile encoded into the eapi header. Defaults to the iOS one. */
      osProfile?: "ios" | "osx"
    } = {},
  ): Promise<any> {
    const authenticated = options.authenticated ?? false
    const domain = options.domain ?? "https://interface.music.163.com"
    const rawCookie = authenticated
      ? options.cookieOverride ?? (await authStore.snapshot()).cookie
      : ""
    const values = this.cookieValues(rawCookie)
    if (authenticated && !values.MUSIC_U) throw new NeteaseAPIError("未登录", 301)
    const header = this.eapiHeader(authenticated, rawCookie, options.osProfile)
    const payloadObj: Record<string, unknown> = {
      ...data,
      header,
      e_r: false,
    }
    const json = sortedJson(payloadObj)
    const digest = md5Hex(`nobody${uri}use${json}md5forencrypt`)
    const payload = `${uri}-36cd479b6b5-${json}-36cd479b6b5-${digest}`
    const params = toHexUpper(aesEcbEncrypt(payload, "e82ckenh8dichen8"))
    const path = uri.replace("/api/", "/eapi/")
    const cookie = authenticated ? this.cookieHeader(rawCookie) : ""

    return this.send(`${domain}${path}`, { params }, {
      userAgent: authenticated
        ? "NeteaseMusic 9.0.90/5038 (iPhone; iOS 16.2; zh_CN)"
        : "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
      cookie,
    })
  }

  async weapi(uri: string, data: Record<string, unknown> = {}): Promise<any> {
    const authSnapshot = await authStore.snapshot()
    const path = uri.replace("/api/", "/weapi/")
    const url = `https://music.163.com${path}`
    let lastError: Error | null = null

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const body = {
          ...data,
          csrf_token: this.csrfToken(authSnapshot.cookie),
        }
        const json = JSON.stringify(body)
        const secretKey = randomString(16, "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789")
        const first = toBase64(aesCbcEncrypt(json, "0CoJUm6Qyw8W8jud", "0102030405060708"))
        const params = toBase64(aesCbcEncrypt(first, secretKey, "0102030405060708"))
        const encSecKey = rsaEncryptWeapiSecret(secretKey)
        return await this.send(
          url,
          { params, encSecKey },
          {
            userAgent:
              "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 Edg/124.0.0.0",
            referer: "https://music.163.com",
            cookie: this.weapiCookieHeader(uri, authSnapshot.cookie),
          },
        )
      } catch (error) {
        lastError = error as Error
        const status = error instanceof NeteaseAPIError ? error.statusCode : undefined
        const retryable =
          !(error instanceof NeteaseAPIError) ||
          status === 408 ||
          status === 429 ||
          (status != null && status >= 500)
        if (!retryable || attempt === 2) break
        await new Promise<void>((resolve) => {
          setTimeout(() => resolve(), 180 * (attempt + 1))
        })
      }
    }
    throw lastError ?? new NeteaseAPIError("weapi failed")
  }
}

export const neteaseClient = new NeteaseClient()
