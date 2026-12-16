import { VStack } from "scripting";
import { setting } from "../util/setting";
import { ItemView } from "./comp/item";

export function View() {
  const items: any = [...setting.list.slice(0, 2)];
  while (items.length < 2) items.push(null);
  return (
    <VStack padding={8}>
      <ItemView i={items[0]} />
      <ItemView i={items[1]} />
    </VStack>
  );
}
