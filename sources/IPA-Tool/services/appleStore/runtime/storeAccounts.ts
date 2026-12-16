import { AppResources } from "../../../constants/AppResources"
import { tr } from "../../../localization"
import { isAccountCardColor, type AccountCardColor } from "../../../utils/accountCardColors"
import { LoginError } from "./errors"

export type StoreAccount = {
  account: string
  username: string
  password: string
  lastLogin: string
  storefrontId: string
  cardColor: AccountCardColor
  Cookie?: string
  dsPersonId?: string
  passwordToken?: string
}

export type StoreAccounts = { accounts: StoreAccount[]; currentAccountId: string | null }

const key = AppResources.appleStoreAccounts
let revision = 0
export const storeAccountRevision = () => revision
export const advanceStoreAccountRevision = () => { revision++ }

const rowFields = new Set(["account", "username", "password", "lastLogin", "storefrontId", "cardColor",
  "Cookie", "dsPersonId", "passwordToken"])
const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value)
const hasText = (value: unknown): value is string => typeof value === "string" && !!value.trim()
export const accountIdentifier = (value: string) => value.trim().toLowerCase()
export const storefrontCode = (storefrontId: string) => storefrontId.split("-", 1)[0]
export const isStorefrontId = (value: unknown): value is string =>
  typeof value === "string" && /^\d+(?:-\d+(?:,\d+)?)?$/.test(value)

const isStoreAccount = (value: unknown): value is StoreAccount => isObject(value) &&
  Object.keys(value).every(field => rowFields.has(field)) &&
  hasText(value.account) && hasText(value.username) && hasText(value.password) && hasText(value.lastLogin) &&
  isStorefrontId(value.storefrontId) && isAccountCardColor(value.cardColor) &&
  (value.Cookie === undefined || typeof value.Cookie === "string") &&
  (value.passwordToken === undefined || typeof value.passwordToken === "string") &&
  (value.dsPersonId === undefined || (typeof value.dsPersonId === "string" &&
    /^[1-9]\d{0,19}$/.test(value.dsPersonId) && BigInt(value.dsPersonId) <= 0xffffffffffffffffn))

export const isStoreAccounts = (value: unknown): value is StoreAccounts => {
  if (!isObject(value) || Object.keys(value).length !== 2 || !Array.isArray(value.accounts) ||
      !value.accounts.every(isStoreAccount)) return false
  return new Set(value.accounts.map(row => accountIdentifier(row.account))).size === value.accounts.length &&
    (value.currentAccountId === null || value.accounts.some(row => row.account === value.currentAccountId))
}

export const readStoreAccounts = (): StoreAccounts => {
  const stored = Storage.get<unknown>(key)
  return isStoreAccounts(stored) ? stored : { accounts: [], currentAccountId: null }
}

export const currentStoreAccount = ({ accounts, currentAccountId }: StoreAccounts = readStoreAccounts()) =>
  accounts.find(row => row.account === currentAccountId)

export const writeStoreAccounts = (value: StoreAccounts) => {
  if (!isStoreAccounts(value) || !Storage.set(key, value))
    throw new LoginError(tr("无法保存 Apple 账号，请重试"))
}
