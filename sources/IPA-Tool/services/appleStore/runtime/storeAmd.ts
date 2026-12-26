import type { AbortSignal } from "scripting"
import { plist } from "../../../utils/plist"
import { generateAmdHeaders, provisionAmd, type AmdIdentity } from "../../../web-sap-signer"
import { readStoreAmdState, saveStoreAmdState, storeAmdIdentity } from "./amdState"
import { APPLE_NATIVE_AUTH_HEADERS } from "./appleHeaders"
import { AppInfoError, LoginError } from "./errors"
import { request } from "./request"
import { tr } from "../../../localization"

type GetAmdHeaders = () => ReturnType<typeof generateAmdHeaders>
type SubmitWithAmd = (getAmdHeaders: GetAmdHeaders) => ReturnType<typeof request>

const pairingBase64 = (value: unknown) => {
  const encoded = typeof value === "string" ? value.replace(/\s/g, "")
    : value instanceof Uint8Array ? Data.fromUint8Array(value)?.toBase64String() : undefined
  if (!encoded || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded))
    throw new LoginError(tr("商店设备验证响应不完整"))
  return encoded
}

const exchangePairing = async (guid: string, clientData: string, headers: Record<string, string>, signal?: AbortSignal) => {
  signal?.throwIfAborted()
  const reply = await request("https://auth.itunes.apple.com/auth/v1/otp/1.5/finish", {
    method: "POST",
    body: String(plist.build({ clientData, guid })),
    headers,
    timeout: 30,
    signal,
    handleRedirect: async () => null,
  })
  if (reply.status !== 200) throw new LoginError(tr("商店登录请求失败（HTTP {0}）", reply.status))
  const pairing = plist.parse(await reply.arrayBuffer()) as Record<string, unknown> | null
  return {
    settingInfoBase64: pairingBase64(pairing?.settingInfo),
    transportKeyBase64: pairingBase64(pairing?.transportKey),
  }
}

const getStoreAmdHeaders = async (identity: AmdIdentity, signal?: AbortSignal) => {
  const readState = () => readStoreAmdState(identity)
  if (!readState()) return null
  const headers = await generateAmdHeaders(identity, readState, signal)
  if (!headers || !readState()) throw new Error(tr("商店设备验证状态不可用，请重新登录验证"))
  return headers
}

export const getDownloadAmdHeaders = async (url: string, guid: string, signal?: AbortSignal) => {
  if (!/^https:\/\/(?:downloaddispatch|p\d+-buy)\.itunes\.apple\.com\/WebObjects\/DownloadDispatch\.woa\/wa\/ent\/download\/?(?:\?|$)/i.test(url))
    return
  const headers = await getStoreAmdHeaders(storeAmdIdentity(guid), signal)
  if (!headers) throw new AppInfoError(tr("商店设备尚未验证，请重新登录"))
  return headers
}

export const withStoreAmd = async (
  guid: string, submit: SubmitWithAmd, headers: Record<string, string> = APPLE_NATIVE_AUTH_HEADERS, signal?: AbortSignal,
) => {
  const identity = storeAmdIdentity(guid, true)
  const readState = () => readStoreAmdState(identity)
  const getAmdHeaders = () => getStoreAmdHeaders(identity, signal)

  let response = await submit(getAmdHeaders)
  signal?.throwIfAborted()
  if (response.headers.get("x-apple-amd-action") === "SP") {
    const challenge = response.headers.get("x-apple-amd-data")
    if (!challenge) throw new LoginError(tr("商店设备验证缺少挑战参数"))
    await provisionAmd(identity, readState, challenge,
      clientData => exchangePairing(guid, clientData, headers, signal),
      state => saveStoreAmdState(identity, state),
      signal,
    )
    response = await submit(getAmdHeaders)
  }
  if (response.headers.get("x-apple-amd-action"))
    throw new LoginError(tr("商店要求额外设备验证，请重新登录"))

  return response
}
