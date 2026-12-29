import sapSignCache from "./sapSignCache"
import { getAuthRuntime } from "./runtime"
import { getMac } from "../services/appleStore/runtime"
import { request } from "../services/appleStore/runtime/request"
import { plist } from "../utils/plist"
import { tr } from "../localization"

export * from "./dmap"
export { generateKBSync } from "./kbsync"
export { generateAmdHeaders, provisionAmd, type AmdIdentity, type AmdState } from "./amd"

export type SapSignBody = string | Data | Uint8Array
export type SapSignerSessionOptions = { useCache?: boolean }

const bodyToBase64 = (body: SapSignBody) => {
  const data = typeof body === "string" ? Data.fromRawString(body)
    : body instanceof Uint8Array ? Data.fromUint8Array(body) : body
  if (!data) throw new Error(tr("SAP 签名 body 不能为空"))
  return data.toBase64String()
}

const requestSetup = async (url: string, setup?: string) => {
  const response = await request(url, {
    method: setup === undefined ? "GET" : "POST",
    headers: {
      "User-Agent": "Configurator/2.17 (Macintosh; OS X 15.2; 24C5089c) AppleWebKit/0620.1.16.11.6",
      "Content-Type": "application/x-plist",
    },
    body: setup === undefined ? undefined : String(plist.build({
      "sign-sap-setup-buffer": Data.fromBase64String(setup)!.toUint8Array(),
    })),
    timeout: 30,
    maxStatus: 200,
    handleRedirect: async () => null,
  })
  const payload = plist.parse(await response.arrayBuffer()) as Record<string, unknown> | null
  const data = payload?.[setup === undefined ? "sign-sap-setup-cert" : "sign-sap-setup-buffer"]
  const encoded = typeof data === "string" ? data.replace(/\s/g, "")
    : data instanceof Uint8Array && data.length ? Data.fromUint8Array(data)?.toBase64String() : undefined
  if (!encoded || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) throw new Error(tr("SAP 握手响应不完整"))
  return encoded
}

const openSession = async () => {
  const runtime = await getAuthRuntime()
  const certificate = await requestSetup("https://s.mzstatic.com/sap/setupCert.plist")
  const started = await runtime.call<{ id: number; request: string }>("sapBegin", [certificate])
  try {
    const reply = await requestSetup("https://fpinit.itunes.apple.com/v1/signSapSetup/legacy", started.request)
    await runtime.call("sapFinish", [started.id, reply])
    return { runtime, id: started.id }
  } catch (error) {
    await runtime.call("sapClose", [started.id]).catch(() => undefined)
    throw error
  }
}

export class SapSignerSession {
  readonly guid: string
  readonly useCache: boolean
  private context: Awaited<ReturnType<typeof openSession>> | undefined
  private queue: Promise<unknown> = Promise.resolve()
  private closing: Promise<void> | undefined

  private constructor(guid: string, options: SapSignerSessionOptions) {
    if (!guid.trim()) throw new TypeError(tr("guid 不能为空"))
    this.guid = guid
    this.useCache = options.useCache === true
  }

  static initialize(guid = getMac(), options: SapSignerSessionOptions = {}) {
    return new SapSignerSession(guid, options)
  }

  private async signNow(bodyBase64: string) {
    const cached = this.useCache ? sapSignCache.get(this.guid, bodyBase64) : null
    if (cached !== null) return cached
    if (!this.context || this.context.runtime.closed) this.context = await openSession()
    const { runtime, id } = this.context
    const result = await runtime.call<string>("sapSign", [id, bodyBase64])
    if (this.useCache) sapSignCache.set(this.guid, bodyBase64, result)
    return result
  }

  sign(body: SapSignBody): Promise<string> {
    if (this.closing) return Promise.reject(new Error(tr("SAP 签名会话已关闭")))
    const bodyBase64 = bodyToBase64(body)
    const result = this.queue.then(() => this.signNow(bodyBase64))
    this.queue = result.catch(() => undefined)
    return result
  }

  close(): Promise<void> {
    this.closing ??= this.queue.then(async () => {
      const context = this.context
      if (context) await context.runtime.call("sapClose", [context.id]).catch(() => undefined)
    })
    return this.closing
  }
}

const signSap = async (body: SapSignBody, useCache = false, guid = getMac()) => {
  const session = SapSignerSession.initialize(guid, { useCache })
  try {
    return await session.sign(body)
  } finally {
    await session.close()
  }
}

export default signSap
