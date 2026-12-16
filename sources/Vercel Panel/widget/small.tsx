import { Divider, Spacer, VStack } from "scripting";
import { View as Header } from "../comp/header";
import { View as Legend } from "../comp/legend";
import { api } from "../class/api";

export function View() {
  return (
    <VStack padding={true}>
      <Header />
      <Divider padding={{ top: -2 }} />
      <Legend
        usage={api.data.data.usage
          .sort((a: any, b: any) => b.percentage - a.percentage)
          .slice(0, 7)}
        size={7}
        spacing={2}
        font={11}
        fontWeight={"medium"}
      />
      <Spacer minLength={0} />
    </VStack>
  );
}
