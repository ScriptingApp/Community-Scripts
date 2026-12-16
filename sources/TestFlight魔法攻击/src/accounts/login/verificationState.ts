import type { AbortSignal } from "scripting"
import { createStateSource } from "../../shared/EventBus"
import type { VerificationFeedback } from "./types"

export type VerificationKind = "idle" | "confirm" | "code" | "checking"
type VerificationState = { kind: VerificationKind; error: string; retryAt?: number }

// 只通知验证阶段；验证码草稿留在本次会话内存，不进入 bus 或永久存储。
export const createLoginVerification = () => {
  const source = createStateSource<VerificationState>({ kind: "idle", error: "" })
  let version = 0, kind: VerificationKind = "idle"
  let pending: ((value: string | null) => void) | undefined
  let draft = ""
  const publish = (next: VerificationState): void => {
    kind = next.kind
    const ticket = ++version
    Thread.runInMain(() => { if (ticket === version) source.write(next) })
  }
  const cancel = (): void => {
    draft = ""
    if (pending) { pending(null); return }
    if (kind !== "idle") publish({ kind: "idle", error: "" })
  }
  const request = (next: "confirm" | "code", signal?: AbortSignal, feedback?: VerificationFeedback): Promise<string | null> => {
    if (signal?.aborted) return Promise.resolve(null)
    if (pending) return Promise.reject(new Error("已有账号正在等待验证码"))
    return new Promise(resolve => {
      const finish = (code: string | null): void => {
        if (pending !== finish) return
        signal?.removeEventListener("abort", aborted)
        pending = undefined
        if (code === null) draft = ""
        publish({ kind: code === null ? "idle" : "checking", error: "" })
        resolve(code)
      }
      const aborted = (): void => finish(null)
      pending = finish
      signal?.addEventListener("abort", aborted)
      publish({ kind: next, error: feedback?.message ?? "", retryAt: feedback?.retryAt })
    })
  }
  const confirmReceived = (): void => {
    if (pending && kind === "confirm") publish({ kind: "code", error: "" })
  }
  const submit = (value: string): boolean => {
    if (!pending || kind !== "code") return false
    const code = value.trim()
    if (!/^[0-9]{6}$/.test(code)) { publish({ kind: "code", error: "验证码应为六位数字" }); return false }
    draft = code
    pending(code)
    return true
  }
  return { source, request, confirmReceived, submit, cancel, readCode: (): string => draft, updateCode: (value: string): void => { draft = value } }
}
export type LoginVerification = ReturnType<typeof createLoginVerification>
