import type { AbortSignal } from "scripting"
import { plist } from "../../../utils/plist"
import signSap from "../../../web-sap-signer"
import { APPLE_NATIVE_AUTH_HEADERS } from "./appleHeaders"
import { LoginError } from "./errors"
import { request } from "./request"
import { withStoreAmd } from "./storeAmd"
import { tr } from "../../../localization"

export type LoginParams = { appleId: string; password: string; code?: string }

type Options = {
  guid: string
  useSignatureCache?: boolean
  headers?: Record<string, string>
  signal?: AbortSignal
}

export const authenticateNative = async (
  { appleId, password, code }: LoginParams,
  { guid, useSignatureCache = false, headers = APPLE_NATIVE_AUTH_HEADERS, signal }: Options,
) => {
  signal?.throwIfAborted()
  const body = String(plist.build({
    appleId,
    password: `${password}${code ?? ""}`,
    guid,
    createSession: true,
    credentialSource: 2,
    isSilentAuthentication: false,
    rmp: "0",
    passwordSettings: { free: "always", paid: "always" },
  }))
  let hasAmd = false
  const response = await withStoreAmd(guid, async getAmdHeaders => {
    signal?.throwIfAborted()
    const signature = await signSap(body, useSignatureCache, guid)
    signal?.throwIfAborted()
    const amdHeaders = await getAmdHeaders()
    signal?.throwIfAborted()
    hasAmd = !!amdHeaders?.["X-Apple-AMD"] && !!amdHeaders?.["X-Apple-AMD-M"]
    const reply = await request("https://auth.itunes.apple.com/auth/v1/native", {
      method: "POST",
      body,
      headers: {
        ...headers,
        ...amdHeaders,
        "X-Apple-ActionSignature": signature,
      },
      timeout: 30,
      signal,
      handleRedirect: async () => null,
    })
    if (reply.status !== 200) throw new LoginError(tr("商店登录请求失败（HTTP {0}）", reply.status))
    return reply
  }, headers, signal)
  return { response, parsed: plist.parse(await response.arrayBuffer()), hasAmd }
}
