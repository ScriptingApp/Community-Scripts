import { HStack, Circle, Spacer, Text, VStack } from "scripting";
import type { Color } from "scripting";
import { colors } from "../const/color";

export function View({
  usage,
  size = 17,
  spacing,
}: {
  usage: any[];
  size?: number;
  spacing: number;
}) {
  // const dict = {
  //   "networking-fast-origin-transfer": "源传输",
  //   "vercel-functions-fluid-cpu-duration": "CPU时间",
  //   "networking-fast-data-transfer": "数据传输",
  //   "networking-edge-requests": "边缘请求",
  //   "vercel-functions-fluid-duration": "内存占用",
  //   "vercel-functions-invocations": "函数调用",
  //   "isr-reads": "ISR读取",
  //   "networking-edge-request-cpu-duration": "CPU耗时",
  //   "vercel-functions-duration": "函数时长",
  //   "networking-microfrontends-routing": "微前端路由",
  // };
  const dict = {
    "networking-fast-origin-transfer": "Origin",
    "vercel-functions-fluid-cpu-duration": "CPU",
    "networking-fast-data-transfer": "Data",
    "networking-edge-requests": "Requests",
    "vercel-functions-fluid-duration": "Memory",
    "vercel-functions-invocations": "Invocations",
    "isr-reads": "ISR",
    "networking-edge-request-cpu-duration": "Edge CPU",
    "vercel-functions-duration": "Duration",
    "networking-microfrontends-routing": "Routing",
  };
  return (
    <VStack alignment={"leading"} monospacedDigit={true} lineLimit={1} spacing={spacing}>
      {usage.map((v, i) => {
        return (
          <HStack key={v.id}>
            <Circle fill={colors[i] as Color} frame={{ height: size }} />
            <Text>{dict[v.id as keyof typeof dict]}</Text>
            <Spacer />
            <Text foregroundStyle={"secondaryLabel"}>{v.percentage.toFixed(1)}%</Text>
          </HStack>
        );
      })}
    </VStack>
  );
}
