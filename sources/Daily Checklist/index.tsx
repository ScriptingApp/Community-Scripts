import { Script, Widget } from "scripting"

// Al ejecutar el script se reinicia el checklist de hoy
Storage.remove("cierre")
Widget.reloadAll()
Script.exit()
