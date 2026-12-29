import { Button, HStack, Image, ProgressView, Spacer, Text, VStack, Widget } from "scripting"
import { cierre, pendientes } from "./cierre"
import { DeshacerIntent, MarcarIntent } from "./app_intents"

function Vista() {
  const c = cierre()
  const p = pendientes()

  return <VStack spacing={5} alignment="leading" padding={60}
    frame={{ maxHeight: "infinity", maxWidth: "infinity" }}
    widgetBackground="#000000">
    <HStack>
      <Text font={26} fontDesign="serif" foregroundStyle={"white"}>
        {p.length === 0 ? "All done!" : "Today's tasks"}
      </Text>
      <Spacer />
      {c.length - p.length > 0 && (
        <Button buttonStyle="plain" intent={DeshacerIntent(undefined)}>
          <Image systemName="arrow.uturn.backward" font={16} foregroundStyle={"#FFFD75"} />
        </Button>
      )}
    </HStack>
    {p.slice(0, 11).map((tarea) => (
      <Button key={tarea.nombre} buttonStyle="plain" intent={MarcarIntent(tarea.nombre)}>
        <HStack spacing={4}>
          <Image systemName="circle" font={10} foregroundStyle={"#FFFD75"} />
          <Text font={15} foregroundStyle={"white"}>{tarea.nombre}</Text>
        </HStack>
      </Button>
    ))}
    <ProgressView value={c.length - p.length} total={c.length} tint={"#FFFD75"} />
    <Text font={12} foregroundStyle="#93A59C">
      {p.length === 0 ? "Great job!" : `${p.length} of ${c.length} tasks left`}
    </Text>
  </VStack>
}

Widget.present(<Vista />)
