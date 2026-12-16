import { Button, Circle, Color, Divider, HStack, Image, Rectangle, Text, VStack, Widget, ZStack } from "scripting"
import { cardIndexKey, countKey } from "./const"
import { SetCardIndexIntent } from "./app_intents"


function WidgetView() {

  const cardIndex = Storage.get<number>(cardIndexKey) ?? 0
  const count = Storage.get<number>(countKey)

  const icons: string[] = [
    "car.fill",
    "tram.fill",
    "bicycle"
  ]

  return <ZStack
    frame={Widget.displaySize}
    alignment="bottom"
    animation={{
      animation: Animation.default(),
      value: cardIndex
    }}
  >
    {icons.map((icon, i) =>
      <Image
        key={"card" + i}
        font={32}
        frame={Widget.displaySize}
        systemName={icon}
        offset={{
          x: (i - cardIndex) * Widget.displaySize.width,
          y: 0
        }}
      />
    )}
    <Text
      contentTransition={
        "numericTextCountsUp"
      }
      offset={{
        x: 0,
        y: -Widget.displaySize.height * 2 / 3
      }}
    >{cardIndex}</Text>
    <HStack
      spacing={16}
      offset={{
        x: 0,
        y: -28
      }}
    >
      {icons.map((icon, i) =>
        <Button
          buttonStyle="plain"
          intent={
            SetCardIndexIntent(i)
          }
        >
          <Image
            systemName={icon}
            font={16}
            foregroundStyle={i == cardIndex ? "accentColor" : "label"}
          />
        </Button>
      )}
    </HStack>
  </ZStack>
}

Widget.present(<WidgetView />)