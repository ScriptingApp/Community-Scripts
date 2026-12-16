import type { StoreAccount } from "./types"

const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value)
const text = (value: unknown): value is string => typeof value === "string" && value.length > 0
const invalid = (): never => { throw new Error("账号服务返回的数据不完整，请稍后重试") }
// 把传输校验集中在接入处，页面无需逐层防御不完整的服务响应。
export const decodeAccount = (input: unknown): StoreAccount => {
  if (!object(input)) return invalid()
  if (!text(input.id) || (input.appleId !== null && !text(input.appleId)) || !text(input.monogram)) return invalid()
  if (input.accountId !== undefined && !text(input.accountId)) return invalid()
  // DSID 以十进制字符串传输，不能先转 Number 丢失 uint64 精度。
  if (input.dsId !== undefined && (typeof input.dsId !== "string" || !/^[1-9][0-9]{0,19}$/.test(input.dsId) ||
    (input.dsId.length === 20 && input.dsId > "18446744073709551615"))) return invalid()
  if (!["ready", "pending", "expired"].includes(String(input.state))) return invalid()
  if (!Number.isInteger(input.appCount) || (input.appCount as number) < 0) return invalid()
  if (input.appCounts !== undefined) {
    if (!object(input.appCounts)) return invalid()
    const counts = [input.appCounts.unexpired, input.appCounts.expired, input.appCounts.unknown]
    if (!counts.every(value => typeof value === "number" && Number.isSafeInteger(value) && value >= 0) ||
      (counts as number[]).reduce((sum, value) => sum + value, 0) !== input.appCount) return invalid()
  }
  if (input.updatedAt !== null && (!text(input.updatedAt) || !Number.isFinite(Date.parse(input.updatedAt)))) return invalid()
  if (input.region !== null && (!object(input.region) || !text(input.region.code) || !text(input.region.name))) return invalid()
  if (!Array.isArray(input.apps) || input.apps.length !== (input.appCount as number)) return invalid()
  if (new Set(input.apps.map(app => app?.id)).size !== input.apps.length) return invalid()
  if (!input.apps.every(app => object(app) && text(app.id) && (app.name === null || text(app.name)) && (app.version === null || text(app.version)))) return invalid()
  if (!input.apps.every(app => app.expirationState === undefined || ["unexpired", "expired", "unknown"].includes(app.expirationState))) return invalid()
  if (object(input.appCounts)) {
    // 校验服务统计与逐项状态一致，不让卡片数量和展开分组互相矛盾。
    for (const state of ["unexpired", "expired", "unknown"])
      if (input.apps.filter(app => (app.expirationState ?? "unknown") === state).length !== input.appCounts[state]) return invalid()
  }
  return input as StoreAccount
}
export const decodeAccounts = (input: unknown): StoreAccount[] => {
  if (!Array.isArray(input)) return invalid()
  const accounts = input.map(decodeAccount)
  if (new Set(accounts.map(account => account.id)).size !== accounts.length) return invalid()
  return accounts
}
