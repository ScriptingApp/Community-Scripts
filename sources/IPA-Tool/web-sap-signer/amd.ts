import type { AbortSignal } from "scripting"
import { tr } from "../localization"
import { getAuthRuntime } from "./runtime"

export type AmdIdentity = { guid: string; hostUUID: string }
export type AmdState = AmdIdentity & {
  version: 1
  filesystem: { hostUUID: string } & Record<string, WebViewJSONValue>
}

type AmdHeaders = Record<"X-Apple-AMD-M" | "X-Apple-AMD", string>
type FinishExchange = { settingInfoBase64: string; transportKeyBase64: string }

let queue: Promise<unknown> = Promise.resolve()

const invalidState = () => new Error(tr("商店设备验证状态不可用，请重新登录验证"))

const readMaterial = (identity: AmdIdentity, readState: () => AmdState | null) => {
  const state = readState()
  if (!state) return null
  if (state.version !== 1 || state.guid !== identity.guid ||
      state.hostUUID !== identity.hostUUID || state.filesystem?.hostUUID !== identity.hostUUID)
    throw invalidState()
  const { hardware, profile } = state.filesystem
  if (typeof hardware !== "string" || !hardware || typeof profile !== "string" || !profile)
    throw invalidState()
  return { hardware, profile }
}

const enqueue = <Result,>(operation: () => Promise<Result>, signal?: AbortSignal): Promise<Result> =>
  new Promise((resolve, reject) => {
    signal?.throwIfAborted()
    const cancel = () => {
      signal?.removeEventListener("abort", cancel)
      reject(signal?.reason)
    }
    signal?.addEventListener("abort", cancel)
    const result = queue.then(async () => {
      signal?.removeEventListener("abort", cancel)
      signal?.throwIfAborted()
      const value = await operation()
      signal?.throwIfAborted()
      return value
    })
    queue = result.catch(() => undefined)
    result.then(resolve, reject)
  })

export const generateAmdHeaders = (
  identity: AmdIdentity, readState: () => AmdState | null, signal?: AbortSignal,
) => enqueue(async () => {
  if (!readMaterial(identity, readState)) return null
  const runtime = await getAuthRuntime()
  signal?.throwIfAborted()
  const material = readMaterial(identity, readState)
  if (!material) return null
  const { hardware, profile } = material
  return runtime.call<AmdHeaders>("amdHeaders", [hardware, profile])
}, signal)

export const provisionAmd = (
  identity: AmdIdentity,
  readState: () => AmdState | null,
  challenge: string,
  exchange: (clientData: string) => Promise<FinishExchange>,
  save: (state: AmdState) => void,
  signal?: AbortSignal,
) => enqueue(async () => {
  const runtime = await getAuthRuntime()
  signal?.throwIfAborted()
  const savedHardware = readMaterial(identity, readState)?.hardware ?? null
  let hardware: string
  let profile: string
  try {
    const started = await runtime.call<{ hardware: string; request: string }>(
      "amdBegin", [challenge, savedHardware],
    )
    hardware = started.hardware
    signal?.throwIfAborted()
    const reply = await exchange(started.request)
    signal?.throwIfAborted()
    profile = await runtime.call<string>("amdFinish", [hardware, reply.settingInfoBase64, reply.transportKeyBase64])
  } catch (error) {
    await runtime.call("amdClose").catch(() => undefined)
    throw error
  }
  signal?.throwIfAborted()
  save({ version: 1, ...identity, filesystem: { hostUUID: identity.hostUUID, hardware, profile } })
}, signal)
