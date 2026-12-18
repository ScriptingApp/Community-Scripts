import { AppResources } from "../constants/AppResources"
import { messages } from "./catalog"

export type AppLanguage = "zh-Hans" | "zh-Hant" | "en"
export type LanguagePreference = AppLanguage | "system"

const preferenceKey = AppResources.languagePreference
const isPreference = (value: unknown): value is LanguagePreference =>
  value === "system" || value === "zh-Hans" || value === "zh-Hant" || value === "en"

const readPreference = (): LanguagePreference => {
  const value = typeof Storage === "undefined" ? undefined : Storage.get(preferenceKey)
  return isPreference(value) ? value : "system"
}

const supportedLanguage = (tag: string): AppLanguage | undefined => {
  const [language, ...parts] = tag.toLowerCase().split(/[-_]/)
  if (language === "en") return "en"
  if (language !== "zh") return undefined
  if (parts.includes("hans")) return "zh-Hans"
  return parts.includes("hant") || parts.some(part => ["tw", "hk", "mo"].includes(part)) ? "zh-Hant" : "zh-Hans"
}

const getSystemLanguage = (): AppLanguage => {
  if (typeof Device === "undefined") return "zh-Hans"
  const tags = Device.preferredLanguages?.filter(Boolean)
  if (tags?.length) return tags.map(supportedLanguage).find(Boolean) ?? "en"
  const locale = Device.systemLanguageTag || Device.systemLocale
  return locale ? supportedLanguage(locale) ?? "en" : "zh-Hans"
}

let preference = readPreference()
let systemLanguage = getSystemLanguage()
const listeners = new Set<(language: AppLanguage) => void>()

export const getLanguagePreference = () => preference
export const getAppLanguage = (): AppLanguage => preference === "system" ? systemLanguage : preference

const notifyLanguageChange = () => {
  const language = getAppLanguage()
  for (const listener of listeners) listener(language)
}

export const refreshSystemLanguage = () => {
  const next = getSystemLanguage()
  if (next === systemLanguage) return
  systemLanguage = next
  if (preference === "system") notifyLanguageChange()
}

export const onLanguageChange = (listener: (language: AppLanguage) => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export const setLanguagePreference = (next: LanguagePreference): boolean => {
  if (next === preference) return true
  if (!Storage.set(preferenceKey, next)) return false
  preference = next
  if (next === "system") systemLanguage = getSystemLanguage()
  notifyLanguageChange()
  return true
}

export type MessageKey = keyof typeof messages

export const freePriceLabels: readonly string[] = ["免费", ...messages["免费"]]

export const tr = (message: MessageKey, ...args: unknown[]): string => {
  const language = getAppLanguage()
  const text = language === "zh-Hans" ? message : messages[message][language === "zh-Hant" ? 0 : 1]
  return args.length ? text.replace(/\{(\d+)\}/g, (_, index) => String(args[Number(index)])) : text
}
