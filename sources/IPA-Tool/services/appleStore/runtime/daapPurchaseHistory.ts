import type { StoreAccount } from "./storeAccounts"
import type { OwnedAppRecord } from "../types"
import type { AbortController } from "scripting"
import { request } from "./request"
import { APPLE_COMMON_HEADERS } from "./appleHeaders"
import {
  dmapConcat,
  dmapString,
  dmapTag,
  dmapText,
  dmapUint8,
  dmapUint32,
  dmapUintValue,
  firstDMapUint,
  walkDMap,
} from "../../../web-sap-signer/dmap"
import type { SapSignBody } from "../../../web-sap-signer"
import { tr } from "../../../localization"
import type { CachedPurchaseHistoryRequest } from "./purchaseHistoryRequestCache"

const PURCHASE_DAAP_BASE_URL =
  "https://pd.itunes.apple.com/WebObjects/MZPurchaseDaap.woa/purchase"
const OWNED_APPS_QUERY = "('com.apple.itunes.extended\\-media\\-kind:131072')"

type SapSignerLike = {
  sign(body: SapSignBody): Promise<string>
}

type PurchaseHistorySignal = AbortController["signal"]

const secondPrecisionDate = (value: Date) =>
  new Date(Math.floor(value.getTime() / 1000) * 1000)

const purchaseHistoryHeaders = (
  account: StoreAccount,
  guid: string,
  now: Date,
) => {
  const date = secondPrecisionDate(now)
  const headers: Record<string, string> = {
    ...APPLE_COMMON_HEADERS,
    Accept: "*/*",
    "Accept-Language": "en-us",
    "Client-Cloud-DAAP-Request-Reason": "5",
    "Client-Cloud-Purchase-Daap-Version": "1.1/Configurator-2.0",
    "Client-DAAP-Version": "3.12",
    Date: date.toUTCString(),
    "iCloud-DSID": String(account.dsPersonId ?? ""),
    "X-Apple-I-Client-Time": date.toISOString().replace(".000Z", "Z"),
    "X-Apple-I-Locale": "en_US",
    "X-Apple-I-TimeZone": "Local",
    "X-Apple-Store-Front": account.storefrontId,
    "X-Apple-TZ": String(-date.getTimezoneOffset()),
    "X-Dsid": String(account.dsPersonId ?? ""),
    "X-Guid": guid,
    "X-Token": String(account.passwordToken ?? ""),
  }

  if (account.Cookie) headers.Cookie = account.Cookie
  return headers
}

const validateDMAPStatus = (label: string, data: Uint8Array) => {
  const status = firstDMapUint(data, "mstt")
  if (status !== undefined && status !== 200) {
    throw new Error(`${label} returned DAAP status ${status}`)
  }
}

const stringBody = (value: string) => {
  const body = Data.fromRawString(value)
  if (!body) throw new Error("URL-form body cannot be converted to Data")
  return body
}

const buildUpdateBody = (sessionID: number) =>
  `session-id=${sessionID}&revision-number=(null)&query=${OWNED_APPS_QUERY}`

const buildItemsBody = (
  sessionID: number,
  revision: number,
  now: Date,
) => {
  const payload = dmapConcat(
    dmapUint32("mstc", Math.floor(now.getTime() / 1000)),
    dmapUint32("mlid", sessionID),
    dmapUint8("mikd", 2),
    dmapUint32("musr", revision),
    dmapUint32("mder", 0),
    dmapString("mque", OWNED_APPS_QUERY),
    dmapTag("aetl"),
  )
  return dmapTag("adsr", payload)
}

const parseOwnedApp = (data: Uint8Array): OwnedAppRecord => {
  const app: OwnedAppRecord = {
    id: "",
    bundleID: "",
    name: "",
    version: "",
  }

  walkDMap(data, tag => {
    switch (tag.name) {
      case "aeSI":
        app.id = String(dmapUintValue(tag.payload, tag.name))
        break
      case "aeBI":
        app.bundleID = dmapText(tag.payload)
        break
      case "aeLN":
        app.name = dmapText(tag.payload)
        break
      case "minm":
        if (!app.name) app.name = dmapText(tag.payload)
        break
      case "aePd":
        app.version = dmapText(tag.payload)
        break
      case "asdp":
        app.purchaseDate = new Date(dmapUintValue(tag.payload, tag.name) * 1000)
        break
    }
  })

  return app
}

const parseOwnedApps = (data: Uint8Array): OwnedAppRecord[] => {
  const apps: OwnedAppRecord[] = []
  const seen = new Set<string>()

  walkDMap(data, tag => {
    if (tag.name !== "mlit") return
    const app = parseOwnedApp(tag.payload)
    if (!app.id || seen.has(app.id)) return
    seen.add(app.id)
    apps.push(app)
  })

  apps.sort((left, right) => {
    return (right.purchaseDate?.getTime() ?? 0) - (left.purchaseDate?.getTime() ?? 0)
  })

  return apps
}

const decodeItems = async (data: Uint8Array): Promise<OwnedAppRecord[]> => {
  let apps: OwnedAppRecord[] = []
  await Thread.runInBackground(() => {
    validateDMAPStatus("purchase history items", data)
    apps = parseOwnedApps(data)
  })
  return apps
}

const fetchItems = async (
  account: StoreAccount,
  guid: string,
  items: CachedPurchaseHistoryRequest,
  body: Data,
  now: Date,
  signal?: PurchaseHistorySignal,
): Promise<OwnedAppRecord[]> => {
  const response = await request(items.url, {
    method: "POST",
    headers: {
      ...purchaseHistoryHeaders(account, guid, now),
      "content-type": "application/x-dmap-tagged",
      "X-Apple-ActionSignature": items.signature,
    },
    body,
    signal,
  })
  return decodeItems(await response.bytes())
}

export const queryDaapPurchaseHistory = async (
  account: StoreAccount,
  guid: string,
  signer: SapSignerLike,
  signal?: PurchaseHistorySignal,
) => {
  const login = await request(`${PURCHASE_DAAP_BASE_URL}/login`, {
    method: "POST",
    headers: purchaseHistoryHeaders(account, guid, new Date()),
    signal,
  })
  const loginData = await login.bytes()
  validateDMAPStatus("purchase history login", loginData)
  const sessionID = firstDMapUint(loginData, "mlid")
  if (sessionID === undefined || sessionID > 0xffffffff)
    throw new Error("purchase history login response did not contain a valid session ID")

  const updateBody = buildUpdateBody(sessionID)
  const updateSignature = await signer.sign(updateBody)
  const update = await request(`${PURCHASE_DAAP_BASE_URL}/update`, {
    method: "POST",
    headers: {
      ...purchaseHistoryHeaders(account, guid, new Date()),
      "content-type": "application/x-www-form-urlencoded",
      "X-Apple-ActionSignature": updateSignature,
    },
    body: stringBody(updateBody),
    signal,
  })
  const updateData = await update.bytes()
  validateDMAPStatus("purchase history update", updateData)
  const revision = firstDMapUint(updateData, "musr")
  if (revision === undefined || revision > 0xffffffff)
    throw new Error("purchase history update response did not contain a valid revision")

  const now = new Date()
  const body = buildItemsBody(sessionID, revision, now)
  const signature = await signer.sign(body)
  const bodyData = Data.fromUint8Array(body)
  if (!bodyData) throw new Error(tr("items request body 无法转换为 Data"))
  const items = {
    url: `${PURCHASE_DAAP_BASE_URL}/databases/${revision}/items`,
    bodyBase64: bodyData.toBase64String(),
    signature,
    revision,
  }
  return { apps: await fetchItems(account, guid, items, bodyData, now, signal), items }
}

export const replayDaapPurchaseHistory = async (
  account: StoreAccount,
  guid: string,
  items: CachedPurchaseHistoryRequest,
  signal?: PurchaseHistorySignal,
): Promise<OwnedAppRecord[]> => {
  const body = Data.fromBase64String(items.bodyBase64)
  if (!body) throw new Error(tr("缓存的 items request body 无法还原"))
  return fetchItems(account, guid, items, body, new Date(), signal)
}
