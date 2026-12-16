import { Button, Navigation, NavigationStack, Script, Text, List, useState, Toggle, VStack } from "scripting"

function View() {
  // Access dismiss function.
  const dismiss = Navigation.useDismiss()
  const [on, setOn] = useState(false)

  return <NavigationStack>
    <VStack
      navigationTitle="Page Title"
      navigationBarTitleDisplayMode="inline"
      toolbar={{
        topBarLeading: <Button
          title="Done"
          action={dismiss}
        />
      }}
      animation={{
        animation: Animation.default(),
        value: on
      }}
    >
      <Toggle
        title="Toggle"
        value={on}
        onChanged={(e) => {
          withAnimation(() => {
            setOn(e)
          })
        }}
      />
      {on ? <Text
        key="On"
        transition={Transition.slide()}
      >On</Text> : <Text
        key="Off"
        transition={Transition.slide()}
      >
        Off
      </Text>}
    </VStack>
  </NavigationStack>
}

async function run() {
  // Present view.
  await Navigation.present({
    element: <View />
  })

  // Avoiding memory leaks.
  Script.exit()
}

run()