import { Script } from "scripting"
import { tr } from "../localization"

type Operation =
  | "sapBegin" | "sapFinish" | "sapSign" | "sapClose"
  | "amdBegin" | "amdFinish" | "amdHeaders" | "amdClose"
  | "kbsync"
type AuthRuntime = Awaited<ReturnType<typeof openRuntime>>

let shared: Promise<AuthRuntime> | undefined
let closeShared: (() => void) | undefined
let shuttingDown = false

const openRuntime = async () => {
  const server = new HttpServer()
  const web = new WebViewController({ ephemeral: true, settings: { inactiveSchedulingPolicy: "none" } })
  let closed = false
  const close = () => {
    if (closed) return
    closed = true
    shared = undefined
    closeShared = undefined
    try { web.dispose() } catch {}
    try { server.stop() } catch {}
  }
  closeShared = close
  const wait = async <Result,>(operation: Promise<Result>): Promise<Result> => {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      return await Promise.race([operation, new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(tr("计算引擎响应超时"))), 20_000)
      })])
    } finally {
      if (timer !== undefined) clearTimeout(timer)
    }
  }

  try {
    server.listenAddressIPv4 = "127.0.0.1"
    for (const name of ["apple-auth-bridge.mjs", "apple-auth.mjs"]) {
      server.registerAsyncHandler(`/${name}`, async () => HttpResponse.raw(200, "OK", {
        headers: { "Content-Type": "text/javascript", "Cache-Control": "no-store" },
        body: await FileManager.readAsData(`${Script.directory}/web-sap-signer/runtime/${name}`),
      }))
    }
    server.registerFile("/apple-auth.wasm", `${Script.directory}/web-sap-signer/runtime/apple-auth.wasm`)
    server.registerAsyncHandler("/", async () => HttpResponse.ok(HttpResponseBody.html("<!doctype html><meta charset=utf-8>")))
    if (server.start({ port: 0, forceIPv4: true, maxRequestBodySize: 1024 }))
      throw new Error(tr("无法启动计算引擎"))
    if (!await wait(web.loadURL(`http://127.0.0.1:${server.port}/`)))
      throw new Error(tr("无法加载计算引擎"))
    await wait(web.callAsyncJavaScript("window.auth = await (await import('/apple-auth-bridge.mjs')).open(); return true;"))
  } catch (error) {
    close()
    throw error
  }

  return {
    get closed() { return closed },
    call: async <Result,>(method: Operation, args: WebViewJSONValue[] = []): Promise<Result> => {
      if (closed) throw new Error(tr("计算引擎已关闭"))
      const result = await wait(web.callAsyncJavaScript<
        { ok: true; value: Result } | { ok: false; error: string }
      >(`
        if (!window.auth) throw new Error("WASM runtime is unavailable")
        try { return { ok: true, value: window.auth[method](...args) ?? null } }
        catch (error) { return { ok: false, error: error instanceof Error ? error.message : String(error) } }
      `, { method, args })).catch(error => {
        close()
        throw error
      })
      if (!result.ok) throw new Error(result.error)
      return result.value
    },
  }
}

export const getAuthRuntime = () => {
  if (shuttingDown) return Promise.reject<AuthRuntime>(new Error(tr("计算引擎已关闭")))
  if (!shared) {
    const pending = openRuntime()
    shared = pending
    pending.catch(() => { if (shared === pending) shared = undefined })
  }
  return shared
}

export const closeAuthRuntime = () => {
  shuttingDown = true
  closeShared?.()
}
