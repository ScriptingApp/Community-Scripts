import { VStack, Spacer } from "scripting";
import { View as TitleView } from "./title";
import { View as ContentView } from "./content";

export function CommonView({ length }: { length: number }) {
  return (
    <VStack padding alignment={"leading"}>
      <TitleView />
      <ContentView length={length} />
      <Spacer />
    </VStack>
  );
}
