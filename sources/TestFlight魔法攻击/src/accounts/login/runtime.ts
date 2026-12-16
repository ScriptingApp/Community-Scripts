import { Script, fetch } from "scripting"
import type { AbortSignal } from "scripting"
import type { LoginRuntime, AMDHeaders } from "./types"
import { readLoginIdentity, amdStateKey as stateKey } from "./identity"
import { logStoreLogin } from "./log"

const files = ["sap.wasm", "unicorn_x86.js", "wasm_exec.js", "crypto-api.mjs", "crypto-worker.js", "amd-generator.mjs", "state-store.mjs", "bridge.mjs"]
const setupURLs = new Set(["https://s.mzstatic.com/sap/setupCert.plist", "https://fpinit.itunes.apple.com/v1/signSapSetup"])
// WASM 在独立 Web Worker 运算；只在登录期间持有 WebView 与本地资源服务。
export const createLoginRuntime = async (signal?: AbortSignal): Promise<LoginRuntime> => {
  if (signal?.aborted) throw new Error("登录已取消")
  const identity = readLoginIdentity(), server = new HttpServer()
  logStoreLogin("runtime-start")
  const web = new WebViewController({ ephemeral: true, settings: { inactiveSchedulingPolicy: "none" } })
  let closed = false
  const close = (): void => {
    if (closed) return
    closed = true
    clearTimeout(timer)
    signal?.removeEventListener("abort", close)
    web.dispose(); server.stop()
    logStoreLogin("runtime-closed")
  }
  const timer = setTimeout(close, 90000)
  signal?.addEventListener("abort", close)
  try {
    server.listenAddressIPv4 = "127.0.0.1"
    for (const name of files) {
      const path = Script.directory + "/assets/store-login/" + name
      if (name.endsWith(".mjs")) {
        server.registerAsyncHandler("/" + name, async () => HttpResponse.raw(200, "OK", {
          headers: { "Content-Type": "text/javascript", "Cache-Control": "no-store" }, body: await FileManager.readAsData(path),
        }))
        continue
      }
      server.registerFile("/" + name, path)
    }
    server.registerAsyncHandler("/", async () => HttpResponse.ok(HttpResponseBody.html("<!doctype html><meta charset=utf-8><title>登录运行时</title>")))
    const error = server.start({ port: 0, forceIPv4: true, maxRequestBodySize: 1024 })
    if (error) throw new Error("无法启动登录运行时")
    await web.addScriptMessageHandler("saveState", (state: unknown) => {
      if (closed || !Keychain.set(stateKey, JSON.stringify(state))) throw new Error("无法保存设备验证状态")
      return true
    })
    await web.addScriptMessageHandler("sapNetwork", async (input: { url: string; method: string; bodyBase64?: string }) => {
      if (closed || !setupURLs.has(input.url)) throw new Error("登录运行时网络请求无效")
      const response = await fetch(input.url, { method: input.method, signal,
        headers: { "Content-Type": "application/x-plist" }, timeout: 30,
        ...(input.bodyBase64 ? { body: Data.fromBase64String(input.bodyBase64)!.toUint8Array()! } : {}),
      })
      return { status: response.status, bodyBase64: Data.fromArrayBuffer(await response.arrayBuffer())!.toBase64String() }
    })
    if (!await web.loadURL("http://127.0.0.1:" + server.port + "/")) throw new Error("登录运行时加载失败")
    const rawState = Keychain.get(stateKey)
    await web.callAsyncJavaScript(`window.loginRuntime = await import('/bridge.mjs'); await loginRuntime.initialize(identity, state); return true;`, {
      identity, state: rawState ? JSON.parse(rawState) : null,
    })
    logStoreLogin("runtime-ready", { hasAMD: !!rawState })
    const call = async <T,>(operation: string, input: unknown = null): Promise<T> => {
      if (closed) throw new Error(signal?.aborted ? "登录已取消" : "登录运行时已结束，请重试")
      return web.callAsyncJavaScript<T>("return await loginRuntime.invoke(operation, input);", { operation, input: input as WebViewJSONValue })
    }
    return {
      guid: identity.guid, kbSync: dsId => call<string>("kbSync", dsId), headers: () => call<AMDHeaders | null>("headers"), sign: body => call<string>("sign", Data.fromRawString(body)!.toBase64String()),
      start: challenge => call("start", challenge), finish: input => call("finish", input), decode: body => call("decode", body), close,
    }
  } catch (error) { close(); throw error }
}
