import type { fetch } from "scripting"
import { readRelayAddress } from "../relay/address"
import { createHttpAccountClient } from "./http"
import { createMockAccountService } from "./mockService"
import { waitForAccount } from "./wait"
export { sampleAccounts } from "./fixtures"

// 默认走完整 HTTP 路由、JSON 和解码流程，transport 在本地截获，不向外发送凭据。
export const createMockAccountClient = (delay?: number) => {
  const service = createMockAccountService({ duration: delay === undefined ? undefined : delay * 8 })
  const requestDelay = delay === undefined ? 160 : delay / 4
  const transport = (async (url: string, options?: { method?: string; signal?: import("scripting").AbortSignal; body?: unknown }) => {
    await waitForAccount(requestDelay, options?.signal)
    const response = service.handle({ method: options?.method ?? "GET", path: new URL(String(url)).pathname, body: options?.body ? JSON.parse(String(options.body)) : undefined })
    return { ok: response.status >= 200 && response.status < 300, status: response.status, json: async () => JSON.parse(JSON.stringify(response.body)) } as Awaited<ReturnType<typeof fetch>>
  }) as typeof fetch
  return createHttpAccountClient(readRelayAddress, transport, { pollInterval: delay === 0 ? 0 : 350 })
}
