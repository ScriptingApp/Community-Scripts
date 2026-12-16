import { Button, Navigation, NavigationStack, Script } from "scripting";
import { View as GridView } from "./grid";

export function View() {
  const dismiss = Navigation.useDismiss();

  return (
    <NavigationStack>
      <GridView
        navigationTitle={Script.name}
        padding
        toolbar={{
          topBarLeading: [
            <Button title={"关闭"} systemImage={"xmark"} action={dismiss} />,
          ],
        }}
      />
    </NavigationStack>
  );
}
