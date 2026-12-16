import { Text, Gauge, Button } from "scripting"
// import { TypeIntent } from "../app_intents"
// import { IntentStorage } from "../util/intent"
import { getOrgan, getShichen } from "../util/time"

export function View() {
  const now = new Date()
  const value = (now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600) / 24

  // return (
  //   <Button intent={TypeIntent(undefined)} buttonStyle={"plain"}>
  //     {IntentStorage.get() ?
  //       (<Gauge
  //         value={value}
  //         tint="tertiaryLabel"
  //         gaugeStyle="accessoryCircular"
  //         label={<Text foregroundStyle="secondaryLabel">时</Text>}
  //         currentValueLabel={<Text>{getOrgan(now.getHours())}</Text>}
  //       />) : (<Gauge
  //         value={value}
  //         tint="tertiaryLabel"
  //         gaugeStyle="accessoryCircular"
  //         label={<Text foregroundStyle="secondaryLabel">时</Text>}
  //         currentValueLabel={<Text>{getShichen(now.getHours())}</Text>}
  //       />)
  //     }
  //   </Button>
  // )

  return (
    <Gauge
      value={value}
      tint="tertiaryLabel"
      gaugeStyle="accessoryCircular"
      label={<Text foregroundStyle="secondaryLabel">{getShichen(now.getHours()) + "时"}</Text>}
      currentValueLabel={<Text>{getOrgan(now.getHours())}</Text>}
    />
  )
}