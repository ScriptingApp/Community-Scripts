import { AppResources } from "../../../constants/AppResources"
import { accountIdentifier } from "./storeAccounts"

const MAX_ENTRIES = 50

export type CachedPurchaseHistoryRequest = {
  url: string
  bodyBase64: string
  signature: string
  revision: number
}

type Cache = Record<string, CachedPurchaseHistoryRequest>

const keyForAccount = (guid: string, account: string) => {
  const device = guid.trim().replace(/:/g, "").toUpperCase()
  return Crypto.md5(Data.fromRawString(`${device}\0${accountIdentifier(account)}`)!).toHexString()
}

const read = (): Cache => {
  const value = Keychain.get(AppResources.purchaseHistoryRequestCache)
  if (typeof value !== "string") return {}
  let record: { byDeviceAccount?: Cache } | null
  try {
    record = JSON.parse(value)
  } catch {
    record = null
  }
  const cache = record?.byDeviceAccount
  if (cache && typeof cache === "object" && !Array.isArray(cache)) return cache
  Keychain.remove(AppResources.purchaseHistoryRequestCache)
  return {}
}

export const getPurchaseHistoryRequest = (guid: string, account: string) =>
  read()[keyForAccount(guid, account)] ?? null

export const setPurchaseHistoryRequest = (
  guid: string,
  account: string,
  request: CachedPurchaseHistoryRequest,
) => {
  const cache = read()
  const key = keyForAccount(guid, account)
  cache[key] = request

  while (Object.keys(cache).length > MAX_ENTRIES) {
    const oldest = Object.keys(cache)[0]
    delete cache[oldest]
  }

  Keychain.set(AppResources.purchaseHistoryRequestCache, JSON.stringify({ byDeviceAccount: cache }))
}
