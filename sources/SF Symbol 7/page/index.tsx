import { Button, Navigation, NavigationSplitView, Script } from "scripting";
import { View as HomeView } from "./home";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationSplitView
      sidebar={
        <HomeView
          navigationTitle={Script.name}
          toolbar={{
            topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
          }}
        />
      }
      content={<></>}>
      <></>
    </NavigationSplitView>
  );
}
