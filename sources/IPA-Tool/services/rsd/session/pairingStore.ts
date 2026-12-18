import { AppResources } from "../../../constants/AppResources"
import { clearLocalResource, readLocalResource, writeLocalResource } from "../../../utils/localAppResources"
import { parseBinary, parseXML } from "../../../utils/plist/plist-parser"
import { isPairingTarget, type PairingTarget } from "../transport/pairing/discovery"
import type { PairingCredentials } from "../transport/pairing/wire"

export const pairingFileLimit = 64 * 1024
const decoder = new TextDecoder("utf-8", { fatal: true })
const validIdentifier = (value: unknown): value is string =>
  typeof value === "string" && /^[\x21-\x7e]{1,128}$/.test(value)
const seedPattern = /^[0-9a-f]{64}$/
const irkPattern = /^[0-9a-f]{32}$/
const pkcs8Header = "302e020100300506032b657004220420"

const asDictionary = (value: unknown) =>
  value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Uint8Array)
    ? value as Record<string, unknown> : undefined
const asKey = (value: unknown) => {
  if (value instanceof Uint8Array) return Buffer.from(value).toString("hex")
  if (typeof value !== "string") return
  const text = value.replace(/\s/g, "")
  if (/^(?:[0-9a-f]{2})+$/i.test(text)) return text.toLowerCase()
  if (!/^(?:[a-z0-9+/]{4})*(?:[a-z0-9+/]{2}==|[a-z0-9+/]{3}=)?$/i.test(text)) return
  return Buffer.from(text, "base64").toString("hex")
}

export const parsePairingFile = (bytes: Uint8Array): PairingCredentials => {
  try {
    if (bytes.length < 8 || bytes.length > pairingFileLimit) throw new Error()
    const binary = String.fromCharCode(...bytes.subarray(0, 8)) === "bplist00"
    const text = binary ? "" : decoder.decode(bytes).trim()
    if (!binary && !text.startsWith("{") && !text.endsWith("</plist>")) throw new Error()
    const plist = asDictionary(binary ? parseBinary(bytes) : text.startsWith("{") ? JSON.parse(text) : parseXML(text))
    const identifier = plist?.identifier
    const key = asKey(plist?.private_key ?? plist?.privateKey)
    const privateKey = key?.startsWith(pkcs8Header) && key.length === pkcs8Header.length + 64
      ? key.slice(pkcs8Header.length) : key?.length === 128 ? key.slice(0, 64) : key
    const rawIrk = plist?.alt_irk ?? plist?.altIrk
    const altIrk = rawIrk === undefined || rawIrk === "" ? undefined : asKey(rawIrk)
    if (!validIdentifier(identifier) || !privateKey || !seedPattern.test(privateKey) ||
        (rawIrk !== undefined && rawIrk !== "" && (!altIrk || !irkPattern.test(altIrk)))) throw new Error()
    return { identifier, privateKey, ...(altIrk && { altIrk }) }
  } catch {
    throw new Error("RSD_PAIRING_FILE_INVALID")
  }
}

export const readPairing = (): PairingCredentials | undefined => {
  const raw = readLocalResource(AppResources.rsdPairing)
  if (typeof raw !== "string" || raw.length > 512) return
  try {
    const record = asDictionary(JSON.parse(raw))
    if (!record || Object.keys(record).some(key => !["identifier", "privateKey", "altIrk"].includes(key))) return
    const { identifier, privateKey, altIrk } = record
    if (validIdentifier(identifier) && typeof privateKey === "string" && seedPattern.test(privateKey) &&
        (altIrk === undefined || (typeof altIrk === "string" && irkPattern.test(altIrk))))
      return { identifier, privateKey, ...(altIrk && { altIrk }) }
  } catch {
    return undefined
  }
}

export const savePairing = (record: PairingCredentials) => {
  if (!writeLocalResource(AppResources.rsdPairing, JSON.stringify(record))) throw new Error("RSD_PAIRING_STORE_FAILED")
}

export const clearPairing = () => writeLocalResource(AppResources.rsdPairing, null)

export const readPairingTarget = () => {
  const target = readLocalResource(AppResources.rsdTarget)
  return isPairingTarget(target) ? target : undefined
}

export const savePairingTarget = (target: PairingTarget) => writeLocalResource(AppResources.rsdTarget, target)
export const clearPairingTarget = () => clearLocalResource(AppResources.rsdTarget)
