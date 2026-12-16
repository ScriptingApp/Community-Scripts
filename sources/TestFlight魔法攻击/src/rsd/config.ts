// 只使用长期配对入口；一次性 RSD 监听端口不能用于预检。
export const REFLECTION_HOST = "10.7.0.1"
export const PAIRING_PORT_KEY = "relay_pairing_port"
export const DEFAULT_PAIRING_PORT = 49152
export const validPairingPort = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value > 0 && value <= 65535
export const pairingPorts = (cached: unknown): number[] => validPairingPort(cached) && cached !== DEFAULT_PAIRING_PORT ? [cached, DEFAULT_PAIRING_PORT] : [DEFAULT_PAIRING_PORT]
