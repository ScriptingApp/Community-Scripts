import { Rectangle, ZStack } from "scripting";
import type { Color } from "scripting";
import { colors } from "../const/color";
import { api } from "../class/api";

export function View({ data }: { data: any }) {
  let current = 0;
  return (
    <ZStack
      alignment={"leading"}
      background={"tertiarySystemFill"}
      clipShape={{
        type: "capsule",
        style: "continuous",
      }}>
      {Object.keys(data)
        .map((k, index) => {
          current += Number(data[k].credits_used);
          return (
            <Rectangle
              key={k}
              fill={{
                gradient: true,
                color: colors[index] as Color,
              }}
              scaleEffect={{
                x: current / api.all,
                y: 1,
                anchor: "leading",
              }}
            />
          );
        })
        .reverse()}
    </ZStack>
  );
}
