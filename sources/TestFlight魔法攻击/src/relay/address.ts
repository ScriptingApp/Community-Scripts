import { createStateSource } from "../shared/EventBus"

export const DEFAULT_ROOT = "http://tf-relay.test"

const addressMessages = {
  format: "请输入完整的 HTTP 或 HTTPS 中转地址",
  protocol: "中转地址须为 HTTP 或 HTTPS",
  credentials: "中转地址不能包含账号、密码或片段",
}

export const readRelayAddress = (): string => Storage.get<string>("server_root")?.trim() || DEFAULT_ROOT
export const saveRelayAddress = (value: string): void => { Storage.set("server_root", value) }

// 工作区只持有稳定地址源；输入叶订阅，启动事件直接读取最后一次输入。
export const createRelayAddress = () => {
  const source = createStateSource(readRelayAddress())
  return { read: source.read, subscribe: source.subscribe, set: (value: string): void => {
    saveRelayAddress(value)
    source.write(value)
  } }
}
export type RelayAddress = ReturnType<typeof createRelayAddress>

const parseAddress = (address: string): URL | null => {
  try { return new URL(address) }
  catch { return null }
}

export const validateRelayAddress = (input: string, messages = addressMessages): string => {
  const address = input.trim() || DEFAULT_ROOT
  const url = parseAddress(address)
  if (!url) throw new Error(messages.format)
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error(messages.protocol)
  if (!url.hostname || url.username || url.password || url.hash) throw new Error(messages.credentials)
  return address
}
