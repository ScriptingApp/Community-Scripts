import { TaskNotifications } from "../../modules/TaskNotifications"

const confirmations = new TaskNotifications<never, { kind: "completed" }>()

export const onNativeInstallComplete = (listener: () => void) => confirmations.subscribe(listener)

export const notifyNativeInstallComplete = () => confirmations.publish({ kind: "completed" })
