import { Navigation, Script } from "scripting"
import { PlayerPage } from "./PlayerPage"

async function run() {
  await Navigation.present({
    element: <PlayerPage />,
    modalPresentationStyle: "fullScreen",
  })
  Script.exit()
}

run()
