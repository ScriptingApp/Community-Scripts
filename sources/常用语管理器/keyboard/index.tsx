import { VStack } from "scripting";
import { View as GridView } from "./grid";

export function View() {
  return (
    <VStack padding>
      <GridView />
    </VStack>
  );
}
