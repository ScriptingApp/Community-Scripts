import type { Cookie } from "scripting"

export const APPLE_COMMON_HEADERS = {
  "user-agent": "Configurator/2.21 (Macintosh; OS X 15.2; 24C5089c) AppleWebKit/0620.1.16.11.6",
  "content-type": "application/x-www-form-urlencoded",
} as const

export const APPLE_NATIVE_AUTH_HEADERS = {
  ...APPLE_COMMON_HEADERS,
  "content-type": "application/x-apple-plist",
  Accept: "*/*",
  "Accept-Language": "zh-Hans-SG",
  "X-Apple-Tz": "28800",
  "X-Apple-Client-Application": "com.apple.TestFlight",
  "X-Apple-Product-Type": "Mac16,12",
}

export const TESTFLIGHT_NATIVE_AUTH_HEADERS = {
  ...APPLE_NATIVE_AUTH_HEADERS,
  "user-agent": "MacAppStore/3.0 com.apple.TestFlight/4.4.0 (Macintosh; OS X 27.2; 26B123) AppleWebKit/2625.2.8.11.9 AMS/1 (dt:1)",
}

export const getTestFlightHeaders = (context: {
  userAgent: string
  storeFrontIdentifier: string
  deviceModel: string
}) => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  "Accept-Language": "en-US",
  "User-Agent": context.userAgent,
  "X-Apple-Store-Front": context.storeFrontIdentifier,
  [context.deviceModel.startsWith("Mac") ? "X-Apple-Device-Model" : "X-Apple-TA-Device"]: context.deviceModel,
})

export const getStoreCookieHeader = (cookies: Cookie[]) =>
  cookies
    .filter(cookie => cookie.domain === ".apple.com" && cookie.path === "/" &&
      (!cookie.expiresDate || cookie.expiresDate.getTime() > Date.now()))
    .map(cookie => `${cookie.name}=${cookie.value}`)
    .join("; ") || undefined
