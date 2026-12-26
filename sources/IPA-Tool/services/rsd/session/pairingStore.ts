import { AppResources } from "../../../constants/AppResources"
import { clearLocalResource, readLocalResource, writeLocalResource } from "../../../utils/localAppResources"
import { parseBinary, parseXML } from "../../../utils/plist/plist-parser"
import type { PairingKind } from "../routes"
import { isPairingTarget, type PairingTarget } from "../transport/pairing/discovery"
import type { PairingCredentials } from "../transport/pairing/wire"

export const pairingFileLimit = 128 * 1024
const classicFileLimit = 64 * 1024
export type StoredPairing = (PairingCredentials & { classic?: string }) |
  { classic: string; identifier?: undefined; privateKey?: undefined; altIrk?: undefined }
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

const readPairingDictionary = (bytes: Uint8Array) => {
  if (bytes.length < 8 || bytes.length > pairingFileLimit) throw new Error()
  const binary = String.fromCharCode(...bytes.subarray(0, 8)) === "bplist00"
  const text = binary ? "" : decoder.decode(bytes).trim()
  if (!binary && !text.startsWith("{") && !text.endsWith("</plist>")) throw new Error()
  return asDictionary(binary ? parseBinary(bytes) : text.startsWith("{") ? JSON.parse(text) : parseXML(text))
}

const isClassicDictionary = (value: Record<string, unknown> | undefined) =>
  !!value && validIdentifier(value.HostID) && validIdentifier(value.SystemBUID) &&
  ["DeviceCertificate", "HostCertificate", "HostPrivateKey"].every(key => !!asKey(value[key]))

const isClassicPairing = (value: unknown): value is string => {
  if (typeof value !== "string" || value.length > Math.ceil(classicFileLimit / 3) * 4) return false
  const bytes = Buffer.from(value, "base64")
  return bytes.length <= classicFileLimit && bytes.toString("base64") === value &&
    isClassicDictionary(readPairingDictionary(new Uint8Array(bytes)))
}

export const parsePairingFile = (bytes: Uint8Array, kind?: PairingKind): StoredPairing => {
  try {
    const plist = readPairingDictionary(bytes)
    if (!plist) throw new Error()
    if (kind !== "remote" && isClassicDictionary(plist) && bytes.length <= classicFileLimit)
      return { classic: Buffer.from(bytes).toString("base64") }
    const classic = kind === "remote" ? undefined : plist.classic
    if (classic !== undefined && !isClassicPairing(classic)) throw new Error()
    if (kind === "classic" && !classic) throw new Error()
    if (kind === "classic" && classic) return { classic }
    if (classic && plist.identifier === undefined && plist.private_key === undefined && plist.privateKey === undefined &&
        plist.alt_irk === undefined && plist.altIrk === undefined) return { classic }
    const identifier = plist.identifier
    const key = asKey(plist.private_key ?? plist.privateKey)
    const privateKey = key?.startsWith(pkcs8Header) && key.length === pkcs8Header.length + 64
      ? key.slice(pkcs8Header.length) : key?.length === 128 ? key.slice(0, 64) : key
    const rawIrk = plist.alt_irk ?? plist.altIrk
    const altIrk = rawIrk === undefined || rawIrk === "" ? undefined : asKey(rawIrk)
    if (!validIdentifier(identifier) || !privateKey || !seedPattern.test(privateKey) ||
        (rawIrk !== undefined && rawIrk !== "" && (!altIrk || !irkPattern.test(altIrk)))) throw new Error()
    return { identifier, privateKey, ...(altIrk && { altIrk }), ...(classic && { classic }) }
  } catch {
    throw new Error("RSD_PAIRING_FILE_INVALID")
  }
}

export const readPairing = (): StoredPairing | undefined => {
  const raw = readLocalResource(AppResources.rsdPairing)
  if (typeof raw !== "string" || raw.length > pairingFileLimit) return
  try {
    const record = asDictionary(JSON.parse(raw))
    if (!record || Object.keys(record).some(key => !["identifier", "privateKey", "altIrk", "classic"].includes(key))) return
    const { identifier, privateKey, altIrk, classic } = record
    if (classic !== undefined && !isClassicPairing(classic)) return
    if (classic && identifier === undefined && privateKey === undefined && altIrk === undefined) return { classic }
    if (validIdentifier(identifier) && typeof privateKey === "string" && seedPattern.test(privateKey) &&
        (altIrk === undefined || (typeof altIrk === "string" && irkPattern.test(altIrk))))
      return { identifier, privateKey, ...(altIrk && { altIrk }), ...(classic && { classic }) }
  } catch {
    return undefined
  }
}

export const savePairing = (record: StoredPairing) => {
  if (!writeLocalResource(AppResources.rsdPairing, JSON.stringify(record))) throw new Error("RSD_PAIRING_STORE_FAILED")
}

export const clearPairing = () => writeLocalResource(AppResources.rsdPairing, null)

export const readPairingTarget = () => {
  const target = readLocalResource(AppResources.rsdTarget)
  return isPairingTarget(target) ? target : undefined
}

export const savePairingTarget = (target: PairingTarget) => writeLocalResource(AppResources.rsdTarget, target)
export const clearPairingTarget = () => clearLocalResource(AppResources.rsdTarget)
