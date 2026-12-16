import type { AccountOperation, StoreAccount } from "../../../accounts/types"
import type { RelayTheme } from "../../../theme"

// 邮箱只是展示资料；缺少邮箱时显示 DSID，不能用 TF UUID 或管理编号冒充账号身份。
export const accountIdentity = (account: StoreAccount): string => account.appleId?.trim() || account.dsId || "DSID 未提供"
export const accountTitle = (account: StoreAccount): string => account.appleId?.trim() ? "Apple ID" : "DSID"

export const accountStatus = (account: StoreAccount, operation?: AccountOperation): string => {
  if (operation === "refreshing") return "刷新中"
  if (operation === "deleting") return "删除中"
  if (account.state === "expired") return "需要重新登录"
  return account.state === "ready" ? "已更新" : "待刷新"
}
export const accountColor = (account: StoreAccount, theme: RelayTheme, operation?: AccountOperation) => {
  if (operation) return theme.textAccent
  if (account.state === "expired") return theme.statusDanger
  return account.state === "ready" ? theme.statusSuccess : theme.textSecondary
}
export const accountUpdated = (value: string | null): string => {
  if (!value) return "尚未刷新"
  return new Date(value).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })
}
