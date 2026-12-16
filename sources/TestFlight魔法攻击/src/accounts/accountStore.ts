import { AbortController } from "scripting"
import type { AbortSignal } from "scripting"
import type { StateSource } from "../shared/EventBus"
import { createAccountState, type AccountEntry, type AccountListState, type AccountFormState } from "./accountState"
import { createAccountProgress } from "./progress"
import type { AccountClient, AccountCredentials, AccountOperation, AccountSyncStatus } from "./types"

export const createAccountStore = (client: AccountClient) => {
  const state = createAccountState(), progress = createAccountProgress()
  const requests = new Map<string | symbol, AbortController>()
  const refreshes = new Map<string, Promise<boolean>>()
  const listKey = Symbol("list"), addKey = Symbol("add")
  let active = false, epoch = 0, addEpoch = 0
  const commit = (change: () => void): void => {
    const ticket = epoch
    Thread.runInMain(() => { if (active && ticket === epoch) change() })
  }
  const execute = async (key: string | symbol, work: (signal: AbortSignal) => Promise<void>, failed: (message: string, error: unknown) => void): Promise<boolean> => {
    if (!active || requests.has(key)) return false
    const controller = new AbortController()
    requests.set(key, controller)
    try {
      await work(controller.signal)
      return !controller.signal.aborted
    } catch (error) {
      if (controller.signal.aborted) return false
      const message = error && typeof error === "object" && "message" in error && typeof error.message === "string" ? error.message : "账号操作失败，请重试"
      failed(message, error)
      return false
    } finally {
      if (requests.get(key) === controller) requests.delete(key)
    }
  }
  const load = async (): Promise<void> => {
    if (!active || requests.has(listKey)) return
    const ticket = epoch, before = state.capture()
    commit(() => {
      const previous = state.list.read()
      if (!previous.loading || previous.error) state.list.write({ ...previous, loading: true, error: "" })
    })
    await execute(listKey, async signal => {
      const accounts = await client.list({ signal })
      if (signal.aborted) return
      commit(() => state.replace(accounts, before))
    }, message => commit(() => state.list.write({ ...state.list.read(), error: message })))
    if (ticket !== epoch) return
    commit(() => {
      if (state.list.read().loading) state.list.write({ ...state.list.read(), loading: false, hasLoaded: true })
    })
  }
  const operate = async (id: string, kind: AccountOperation): Promise<boolean> => {
    if (!active || requests.has(id)) return false
    commit(() => {
      state.update(id, { ...state.account(id).read(), operation: kind, error: "" })
      progress.write(id, kind === "refreshing" ? { state: "running" } : undefined)
    })
    const task = execute(id, async signal => {
      const onProgress = (next: AccountSyncStatus): void => {
        if (signal.aborted || requests.get(id)?.signal !== signal || next.state === "complete") return
        commit(() => progress.write(id, next))
      }
      const account = kind === "refreshing" ? await client.refresh(id, { signal, onProgress }) : await client.remove(id, { signal })
      if (signal.aborted) return
      commit(() => {
        if (account) state.update(id, { account, error: "" })
        else state.remove(id)
        progress.write(id, account ? { state: "complete" } : undefined)
      })
    }, message => commit(() => {
      state.update(id, { ...state.account(id).read(), operation: undefined, error: kind === "deleting" ? `删除账号失败：${message}` : "" })
      if (kind === "refreshing") progress.write(id, { state: "failed", message })
    }))
    if (kind === "refreshing") refreshes.set(id, task)
    try { return await task }
    finally { if (refreshes.get(id) === task) refreshes.delete(id) }
  }
  const add = async (credentials: AccountCredentials, authenticated?: (id: string, refresh: Promise<boolean>) => void): Promise<boolean> => {
    if (!active || requests.has(addKey)) return false
    const ticket = epoch, attempt = ++addEpoch
    commit(() => state.form.write({ adding: true, error: "" }))
    const success = await execute(addKey, async signal => {
      const account = await client.add(credentials, { signal })
      if (signal.aborted) return
      commit(() => {
        // 取消也会使已排队的提交失效；插入与启动刷新在同一主线程回调判断。
        if (signal.aborted || attempt !== addEpoch) return
        state.insert(account)
        // 添加已经成功；后续拉取失败也不把它当作添加失败。
        const current = refreshes.get(account.id)
        const refresh = current ? current.then(() => active && ticket === epoch ? operate(account.id, "refreshing") : false) : operate(account.id, "refreshing")
        authenticated?.(account.id, refresh)
      })
    }, (message, error) => commit(() => {
      const retryAt = error && typeof error === "object" && "retryAt" in error && typeof error.retryAt === "number" ? error.retryAt : undefined
      const canContinueVerification = !!error && typeof error === "object" && "canContinueVerification" in error && error.canContinueVerification === true
      if (attempt === addEpoch) state.form.write({ adding: false, error: message, retryAt, canContinueVerification })
    }))
    if (ticket === epoch) commit(() => {
      if (attempt === addEpoch && state.form.read().adding) state.form.write({ ...state.form.read(), adding: false })
    })
    return success
  }
  const clearFormError = (): void => {
    const form = state.form.read()
    if (form.error || form.canContinueVerification) state.form.write({ ...form, error: "", canContinueVerification: false })
  }
  const dismissFormError = (): void => commit(clearFormError)
  const dismissError = (id?: string): void => commit(() => {
    if (id) { state.update(id, { ...state.account(id).read(), error: "" }); return }
    const list = state.list.read()
    if (list.error) state.list.write({ ...list, error: "" })
    clearFormError()
  })
  const cancelAdd = (): void => {
    addEpoch++
    const request = requests.get(addKey)
    request?.abort()
    commit(() => {
      const current = state.form.read()
      if (current.adding || current.error) state.form.write({ adding: false, error: "" })
    })
  }
  const clear = (): void => {
    epoch++
    addEpoch++
    requests.forEach(controller => controller.abort())
    requests.clear()
    refreshes.clear()
    commit(() => {
      state.list.read().entries.forEach(entry => progress.write(entry.id, undefined))
      state.replace([], state.capture())
      state.form.write({ adding: false, error: "" })
    })
  }
  const start = (): (() => void) => {
    active = true
    epoch++
    void load()
    return () => {
      active = false
      epoch++
      requests.forEach(controller => controller.abort())
      requests.clear()
      refreshes.clear()
    }
  }
  return {
    list: state.list as StateSource<AccountListState>, form: state.form as StateSource<AccountFormState>,
    account: (id: string): StateSource<AccountEntry> => state.account(id), progress,
    start, load, add, cancelAdd, operate, dismissError, dismissFormError, clear, moveToFront: state.moveToFront,
  }
}
export type AccountsModel = ReturnType<typeof createAccountStore>
