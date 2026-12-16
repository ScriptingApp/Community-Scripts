import { fetch } from "scripting"
import { readRelayAddress } from "../relay/address"
import { createHttpAccountClient } from "./http"
import { createStoreLogin } from "./login/native"
import { createLoginRuntime } from "./login/runtime"
import { storeTransport } from "./login/transport"
import { requestStoreVerification, withStoreVerification } from "./login/verification"
import { initializeRelay } from "./initialize"
import { readTestFlightClient } from "./clientVersion"
import type { LoginVerification } from "./login/verificationState"

// 登录计算只在 add 内执行；列表、刷新、删除共用 Surge 当前的永久存储。
export const createSurgeAccountClient = (verification?: LoginVerification) => createHttpAccountClient(readRelayAddress, fetch, {
  prepare: async (root, signal) => initializeRelay(root, await readTestFlightClient(signal), signal), requestTimeout: 65000, syncTimeout: 70000,
  login: withStoreVerification(createStoreLogin(createLoginRuntime, storeTransport),
    verification ? (signal, error) => verification.request("code", signal, error) : requestStoreVerification),
})
