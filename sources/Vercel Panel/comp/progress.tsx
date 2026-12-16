import { ProgressView, Rectangle, VStack } from "scripting";
import type { Color } from "scripting";
import { colors } from "../const/color";
import { api } from "../class/api";

export function View({ data }: { data: any }) {
  return (
    <VStack>
      {Object.keys(data).map((m: any, i: number) => (
        <ProgressView
          key={i}
          value={m.value}
          // foregroundStyle={{
          //   gradient: true,
          //   color: colors[i] as Color,
          // }}
        />
      ))}
    </VStack>
  );
}
