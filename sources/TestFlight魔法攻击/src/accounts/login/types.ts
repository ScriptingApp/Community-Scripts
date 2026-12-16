import type { AbortSignal, Cookie } from "scripting"
import type { AccountCredentials } from "../types"

export type AMDHeaders = { "X-Apple-AMD-M": string; "X-Apple-AMD": string }
export type LoginMaterials = {
  appleId: string
  guid: string
  kbSync: string
  device: { deviceModel: string; headers: Record<string, string> }
  ck: { dsId: string; storeFrontIdentifier: string; storeCookies: Record<string, string> }
  amd: { machine: string; oneTimePassword: string }
}
export type LoginRuntime = {
  guid: string
  headers: () => Promise<AMDHeaders | null>
  kbSync: (dsId: string) => Promise<string>
  sign: (body: string) => Promise<string>
  start: (challenge: string) => Promise<{ session: number; cpimBase64: string }>
  finish: (input: { session: number; settingInfoBase64: string; transportKeyBase64: string }) => Promise<void>
  decode: (body: string) => Promise<Record<string, unknown>>
  close: () => void
}
export type StoreResponse = { status: number; header: (name: string) => string | null; cookies: Cookie[]; body: string }
export type StoreTransport = (url: string, headers: Record<string, string>, body: string, signal?: AbortSignal) => Promise<StoreResponse>
export type LoginOperation = (credentials: AccountCredentials, signal?: AbortSignal) => Promise<LoginMaterials>
export type VerificationFeedback = { message: string; retryAt?: number }
