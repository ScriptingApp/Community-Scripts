import type { AbortSignal, Cookie } from "scripting"
import { tr } from "../../../localization"
import type { OwnedAppRecord } from "../types"
import { APPLE_COMMON_HEADERS } from "./appleHeaders"
import { HTTPError, request } from "./request"

const record = (value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined

const text = (value: unknown) => typeof value === "string" ? value.trim()
  : typeof value === "number" && Number.isSafeInteger(value) ? String(value) : ""

const date = (value: string) => {
  if (!value) return
  const normalized = value.replace(/[\u00a0\u202f]/g, " ")
  const timestamp = /^\d{10,13}$/.test(normalized)
    ? Number(normalized) * (normalized.length === 10 ? 1000 : 1)
    : Date.parse(normalized.replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/, "$1/$2/$3"))
  return Number.isFinite(timestamp) ? new Date(timestamp) : undefined
}

const readApp = (value: unknown, invoiceDate: string): OwnedAppRecord | undefined => {
  const item = record(value)
  if (!item) throw new Error("COMMERCE_PURCHASE_INVALID_ITEM")
  const kind = text(item.kind).toLowerCase()
  if (kind !== "app" && !kind.endsWith(" app")) return
  const id = text(item["item-id"] ?? item.itemId)
  if (!/^\d+$/.test(id)) throw new Error("COMMERCE_PURCHASE_INVALID_APP_ID")
  const name = text(item["item-name"] ?? item.itemName) || text(item["item-title"] ?? item.itemTitle)
  const purchaseDate = date(text(item["purchase-date"] ?? item.purchaseDate)) ?? date(invoiceDate)
  return { id, bundleID: "", name, version: "", purchaseDate }
}

const parseCommercePurchasePage = (data: unknown) => {
  const attributes = record(record(record(data)?.data)?.attributes)
  const complete = attributes?.["is-complete"] ?? attributes?.isComplete
  const purchases = attributes?.purchases
  if (typeof complete !== "boolean" || !Array.isArray(purchases))
    throw new Error("COMMERCE_PURCHASE_INVALID_RESPONSE")

  const orders: string[] = []
  const apps: OwnedAppRecord[] = []
  for (const value of purchases) {
    const invoice = record(value)
    if (!invoice || !Array.isArray(invoice.items)) throw new Error("COMMERCE_PURCHASE_INVALID_INVOICE")
    const order = text(invoice["order-id"] ?? invoice.orderId)
    const invoiceDate = text(invoice["invoice-date"] ?? invoice.invoiceDate)
    orders.push(order || JSON.stringify([invoiceDate, invoice.items]))
    for (const item of invoice.items) {
      const app = readApp(item, invoiceDate)
      if (app) apps.push(app)
    }
  }
  return { complete, orders, apps }
}

const decodeCommercePurchasePage = async (body: string) => {
  let page: ReturnType<typeof parseCommercePurchasePage> | undefined
  await Thread.runInBackground(() => {
    page = parseCommercePurchasePage(JSON.parse(body))
  })
  if (!page) throw new Error("COMMERCE_PURCHASE_INVALID_RESPONSE")
  return page
}

const hostName = "buy.itunes.apple.com"
const historyPath = "/commerce/account/purchases"
const commerceHost = /^(?:p\d+-)?buy\.itunes\.apple\.com$/
const podPattern = /^\d{1,6}$/
const redirects = [301, 302, 303, 307, 308]

const isHistoryURL = (url: URL) => url.protocol === "https:" && commerceHost.test(url.hostname) &&
  !url.port && !url.username && !url.password && !url.hash && url.pathname === historyPath

const matchesPage = (url: URL, range: string, page: number) => {
  const ranges = url.searchParams.getAll("range")
  const pages = url.searchParams.getAll("page")
  return ranges.length === 1 && ranges[0] === range &&
    (pages.length === 0 ? page === 1 : pages.length === 1 && pages[0] === String(page))
}

const hostForPod = (pod: string) => podPattern.test(pod) ? `p${pod}-${hostName}` : undefined

const cookieDomainMatches = (host: string, domain: string) => {
  const normalized = domain.toLowerCase()
  return normalized.startsWith(".") ? host === normalized.slice(1) || host.endsWith(normalized) : host === normalized
}

const cookiePathMatches = (path: string) =>
  path === historyPath || historyPath.startsWith(path.endsWith("/") ? path : `${path}/`)

export const createCommercePageReader = (
  cookie: string,
  headers: Record<string, string>,
  signal: AbortSignal,
  assertCurrent: () => void,
) => {
  const receivedCookies = new Map<string, Cookie>()
  const initialCookies = cookie.split(";").map(part => part.trim()).filter(part => part.indexOf("=") > 0)
  const initialPod = initialCookies.find(part => part.startsWith("itspod="))?.slice("itspod=".length) ?? ""
  let host = hostForPod(initialPod) ?? hostName

  const headersFor = (destination: string) => {
    const cookies = new Map(initialCookies.map(part => [part.split("=", 1)[0], part]))
    for (const cookie of receivedCookies.values()) {
      if (!cookieDomainMatches(destination, cookie.domain)) continue
      if (!cookie.value || (cookie.expiresDate && cookie.expiresDate.getTime() <= Date.now())) cookies.delete(cookie.name)
      else cookies.set(cookie.name, `${cookie.name}=${cookie.value}`)
    }
    return {
      "User-Agent": APPLE_COMMON_HEADERS["user-agent"],
      "Accept": "application/json",
      "Accept-Language": "en-us",
      ...headers,
      ...(cookies.size && { Cookie: Array.from(cookies.values()).join("; ") }),
    }
  }

  return async (year: number, page: number) => {
    const range = `${year}-all`
    let url = new URL(historyPath, `https://${host}`)
    url.searchParams.set("isDeepLink", "false")
    url.searchParams.set("isJsonApiFormat", "true")
    url.searchParams.set("range", range)
    if (page > 1) url.searchParams.set("page", String(page))

    let reportedHost: string | undefined
    for (let hop = 0; hop <= 4; hop++) {
      signal.throwIfAborted()
      assertCurrent()
      const response = await request(url.href, {
        method: "GET", maxStatus: 399, signal, timeout: 30,
        headers: headersFor(url.hostname), handleRedirect: async () => null,
      }).catch((error: unknown) => {
        if (error instanceof HTTPError && (error.status === 401 || error.status === 403))
          throw new Error(tr("商店会话不可用，请重新登录"), { cause: error })
        throw error
      })
      for (const cookie of response.cookies) {
        if (!cookieDomainMatches(url.hostname, cookie.domain) || !cookiePathMatches(cookie.path)) continue
        receivedCookies.set(`${cookie.domain}:${cookie.path}:${cookie.name}`, cookie)
      }
      reportedHost = hostForPod(response.headers.get("pod")?.trim() ?? "") ?? reportedHost
      if (response.status < 300) {
        const result = await decodeCommercePurchasePage(await response.text())
        signal.throwIfAborted()
        host = reportedHost ?? url.hostname
        return result
      }

      const location = response.headers.get("location")
      if (!redirects.includes(response.status) || !location || hop === 4)
        throw new Error("COMMERCE_PURCHASE_INVALID_REDIRECT")
      const next = new URL(location, url.href)
      if (!isHistoryURL(next) || !matchesPage(next, range, page))
        throw new Error("COMMERCE_PURCHASE_INVALID_REDIRECT")
      url = next
    }
    throw new Error("COMMERCE_PURCHASE_INVALID_REDIRECT")
  }
}
