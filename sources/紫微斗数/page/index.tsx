import {
  Button,
  NavigationStack,
  Navigation,
  Toolbar,
  ToolbarItem,
  ToolbarSpacer,
} from "scripting";
import { LayoutView } from "./layout";
import { View as AiView } from "./analyse";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  return (
    <LayoutView
      padding={{ leading: true, trailing: true, bottom: true, top: 4 }}
      ignoresSafeArea={{ edges: "bottom" }}
      navigationTitle="紫微斗数"
      navigationBarTitleDisplayMode={"inline"}
      frame={{
        maxWidth: 800,
        // minWidth: 600, minHeight: 1100
      }}
      toolbar={
        <Toolbar>
          <ToolbarSpacer placement={"topBarTrailing"} />
          <ToolbarItem placement={"topBarTrailing"}>
            <Button
              title={"AI分析"}
              systemImage={"apple.intelligence"}
              action={() => {
                Navigation.present(<AiView />);
              }}
            />
          </ToolbarItem>
        </Toolbar>
      }
    />
  );
}
