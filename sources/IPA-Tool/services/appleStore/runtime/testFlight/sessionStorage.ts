import { accountIdentifier } from "../storeAccounts"
import type { Session } from "./protocol"

export type TestFlightSessions = { deviceGuid: string; sessions: Session[] }

const sessionFields = new Set(["account", "generation", "accountId", "sessionId", "needsLogin",
  "dsId", "deviceVendorId", "storeFrontIdentifier", "storeCookies"])
const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value)
const matches = (value: unknown, pattern: RegExp): value is string =>
  typeof value === "string" && pattern.test(value)

const isSession = (value: unknown): value is Session => isObject(value) &&
  Object.keys(value).every(field => sessionFields.has(field)) &&
  matches(value.account, /\S/) && matches(value.generation, /\S/) &&
  matches(value.accountId, /^(?!\.{1,2}$)[A-Za-z0-9_.~-]{1,256}$/) &&
  matches(value.sessionId, /^(?!\s*$)[^\r\n\0]+$/) &&
  matches(value.dsId, /^[1-9]\d{0,19}$/) && BigInt(value.dsId) <= 0xffffffffffffffffn &&
  matches(value.deviceVendorId, /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i) &&
  matches(value.storeFrontIdentifier, /^\d+-\d+(?:,\d+)?$/) &&
  isObject(value.storeCookies) && Object.values(value.storeCookies).every(cookie => typeof cookie === "string") &&
  (value.needsLogin === undefined || typeof value.needsLogin === "boolean")

export const isTestFlightSessions = (value: unknown, guid: unknown): value is TestFlightSessions =>
  isObject(value) && Object.keys(value).length === 2 &&
  matches(value.deviceGuid, /^(?:[0-9a-f]{12}|[0-9a-f]{2}(?::[0-9a-f]{2}){5})$/i) &&
  value.deviceGuid === guid && Array.isArray(value.sessions) && value.sessions.every(isSession) &&
  new Set(value.sessions.map(row => accountIdentifier(row.account))).size === value.sessions.length
