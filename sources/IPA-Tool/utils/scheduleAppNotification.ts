import { Notification, Script } from "scripting"

export const scheduleAppNotification = (options: { title: string; body?: string }) => {
  const { icon, color } = Script.metadata
  return Notification.schedule({
    ...options,
    iconImageData: { systemImage: icon, color },
    tapAction: { type: "openURL", url: "scripting://" },
  })
}
