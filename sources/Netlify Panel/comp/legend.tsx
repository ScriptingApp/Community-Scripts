import { HStack, Circle, Spacer, Text, VStack } from "scripting";
import type { Color } from "scripting";
import { colors } from "../const/color";
import { api } from "../class/api";
import { formatCredits } from "../util/format";

export function View({ data, size = 9, spacing }: { data: any; size?: number; spacing?: number }) {
  let remain = api.all;

  const dict = {
    ai_inference: "AI",
    production_deploys: "Deploys",
    functions: "Functions",
    bandwidth: "Bandwidth",
    web_requests: "Requests",
    form_submissions: "Forms",
  };

  return (
    <VStack alignment={"leading"} monospacedDigit={true} lineLimit={1} spacing={spacing}>
      {Object.keys(data).map((key, index) => {
        const c = Number(data[key].credits_used);
        remain -= c;
        const { value, unit } = formatCredits(c);
        return (
          <HStack key={key}>
            <Circle fill={colors[index] as Color} frame={{ height: size }} />
            <Text foregroundStyle={"secondaryLabel"}>{dict[key as keyof typeof dict] + ": "}</Text>
            <Spacer />
            <Text>{value + unit}</Text>
          </HStack>
        );
      })}
      {(() => {
        const { value, unit } = formatCredits(remain);
        return (
          <HStack>
            <Circle frame={{ height: size }} fill="tertiaryLabel" />
            <Text foregroundStyle="secondaryLabel">{"Remains: "}</Text>
            <Spacer />
            <Text>{value + unit}</Text>
          </HStack>
        );
      })()}
    </VStack>
  );
}
