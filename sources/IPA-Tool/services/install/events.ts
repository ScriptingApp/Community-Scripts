import { tr } from "../../localization"
import { EventBus } from "../../modules/EventBus"

const installBus = new EventBus()
const installComplete = "installComplete"

export const onNativeInstallComplete = (listener: () => void) => {
  installBus.on(installComplete, listener)
  return () => { installBus.off(installComplete, listener) }
}

export const notifyNativeInstallComplete = () => {
  void Promise.resolve().then(() => installBus.emit(installComplete))
    .catch(error => console.warn(tr("RSD：通知安装完成失败"), error))
}
