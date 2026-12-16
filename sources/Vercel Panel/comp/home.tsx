import { Chart, DonutChart, HStack, Spacer, Text } from "scripting";

export function View({ usage, size = 17 }: { usage: any[]; size?: number; spacing?: number }) {
  return (
    <>
      {usage.map((m: any) => (
        <HStack key={m.id}>
          <Chart chartLegend={"hidden"} frame={{ height: size, width: size }}>
            <DonutChart
              marks={[m.value, m.limit].map((v, x) => ({
                category: String(x),
                value: v,
                innerRadius: { type: "ratio", value: 0.618 },
                angularInset: 1,
                cornerRadius: 2,
                foregroundStyle: x === 0 ? "accentColor" : "tertiarySystemBackground",
              }))}
            />
          </Chart>
          <Text>{m.title}</Text>
          <Spacer />
          <Text foregroundStyle={"secondaryLabel"}>{m.percentage.toFixed(1)}%</Text>
        </HStack>
      ))}
    </>
  );
}
