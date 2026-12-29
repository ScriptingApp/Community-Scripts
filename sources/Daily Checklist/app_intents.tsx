import { AppIntentManager, AppIntentProtocol, Widget} from "scripting"
import { deshacerUltima, marcarHecha } from "./cierre"

export const MarcarIntent = AppIntentManager.register({
  name: "MarcarIntent",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (nombre: string) => {
    marcarHecha(nombre)          // marcar la tarea
    Widget.reloadAll()   // refrescar el widget
  }
})

export const DeshacerIntent = AppIntentManager.register({
  name: "DeshacerIntent",
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    deshacerUltima()
    Widget.reloadAll()
  }
})
