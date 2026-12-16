import { Button, Navigation, NavigationStack, Script } from "scripting";
import { View as TrainView } from "./train";
import { View as SettingView } from "./setting";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        toolbar={{
          topBarLeading: [
            <Button title={"关闭"} systemImage={"xmark"} action={dismiss} />,
          ],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  return (
    <TrainView
      toolbar={{
        topBarTrailing: [
          <Button
            title={"设置"}
            systemImage={"gear"}
            action={async () =>
              await Navigation.present({
                element: <SettingView />,
              })
            }
          />,
        ],
      }}
    />
  );
}
