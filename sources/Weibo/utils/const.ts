import { Color } from "scripting"

export const settingsKey = "weibo.settings"

export type OpenDestination = "h5" | "weiboIntlApp"

export type Settings = {
  textColor: Color
  openDestination: OpenDestination

}