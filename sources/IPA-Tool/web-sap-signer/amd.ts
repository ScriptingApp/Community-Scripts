import { Script, type AbortSignal } from "scripting"
import { createAmdQueue } from "./amdQueue"
import { tr } from "../localization"

export type AmdIdentity = { guid: string; hostUUID: string }
export type AmdState = AmdIdentity & {
  version: 1
  filesystem: { hostUUID: string } & Record<string, WebViewJSONValue>
}
type AmdHeaders = Record<"X-Apple-AMD-M" | "X-Apple-AMD", string>
type FinishExchange = { settingInfoBase64: string; transportKeyBase64: string }

const assets = ["bridge.mjs", "amd-generator.mjs", "crypto-worker.js", "unicorn_x86.js", "wasm_exec.js", "sap.wasm"]
const enqueue = createAmdQueue<Awaited<ReturnType<typeof openRuntime>>>()

const withDeadline = async <Result,>(operation: Promise<Result>): Promise<Result> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([operation, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(tr("AMD 运行时响应超时"))), 20_000)
    })])
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

async function openRuntime(identity: AmdIdentity, state: AmdState | null) {
  const server = new HttpServer()
  const web = new WebViewController({ ephemeral: true, settings: { inactiveSchedulingPolicy: "none" } })
  let usable = true
  let closed = false
  const close = () => {
    if (closed) return
    closed = true
    usable = false
    try { web.dispose() } finally { server.stop() }
  }
  const call = async <Result,>(
    body: string,
    args?: Record<string, WebViewJSONValue>,
  ): Promise<Result> => {
    try {
      return await withDeadline(web.callAsyncJavaScript<Result>(body, args))
    } catch (error) {
      usable = false
      throw error
    }
  }

  try {
    server.listenAddressIPv4 = "127.0.0.1"
    for (const asset of assets) {
      const path = `${Script.directory}/web-sap-signer/runtime/${asset}`
      if (asset.endsWith(".mjs")) {
        server.registerAsyncHandler(`/${asset}`, async () => HttpResponse.raw(200, "OK", {
          headers: { "Content-Type": "text/javascript", "Cache-Control": "no-store" },
          body: await FileManager.readAsData(path),
        }))
      } else {
        server.registerFile(`/${asset}`, path)
      }
    }
    server.registerAsyncHandler("/", async () =>
      HttpResponse.ok(HttpResponseBody.html("<!doctype html><meta charset=utf-8><title>AMD</title>")))
    if (server.start({ port: 0, forceIPv4: true, maxRequestBodySize: 1024 }))
      throw new Error(tr("无法启动 AMD 运行时"))
    if (!await withDeadline(web.loadURL(`http://127.0.0.1:${server.port}/`)))
      throw new Error(tr("无法加载 AMD 运行时"))
    await call("window.amd = await (await import('/bridge.mjs')).open(identity, state); return true;", { identity, state })
  } catch (error) {
    close()
    throw error
  }

  return {
    get usable() { return usable },
    headers: () => call<AmdHeaders | null>("return await window.amd.headers();"),
    async provision(
      challenge: string,
      exchange: (clientData: string) => Promise<FinishExchange>,
      save: (state: AmdState) => void,
      signal?: AbortSignal,
    ) {
      try {
        const started = await call<{ session: string | number; cpimBase64: string }>(
          "return await window.amd.start(challenge);", { challenge })
        signal?.throwIfAborted()
        const reply = await exchange(started.cpimBase64)
        signal?.throwIfAborted()
        const updated = await call<AmdState>("return await window.amd.finish(exchange);", {
          exchange: { session: started.session, ...reply },
        })
        signal?.throwIfAborted()
        save(updated)
      } catch (error) {
        usable = false
        throw error
      }
    },
    close,
  }
}

const queue = <Result,>(
  identity: AmdIdentity,
  readState: () => AmdState | null,
  operation: (runtime: Awaited<ReturnType<typeof openRuntime>>) => Promise<Result>,
  signal?: AbortSignal,
) => {
  return enqueue(`${identity.guid}:${identity.hostUUID}`, () => openRuntime(identity, readState()), runtime => {
    readState()
    return operation(runtime)
  }, signal)
}

export const generateAmdHeaders = (
  identity: AmdIdentity, readState: () => AmdState | null, signal?: AbortSignal,
) => queue(identity, readState, runtime => runtime.headers(), signal)

export const provisionAmd = (
  identity: AmdIdentity,
  readState: () => AmdState | null,
  challenge: string,
  exchange: (clientData: string) => Promise<FinishExchange>,
  save: (state: AmdState) => void,
  signal?: AbortSignal,
) => queue(identity, readState, runtime => runtime.provision(challenge, exchange, save, signal), signal)
