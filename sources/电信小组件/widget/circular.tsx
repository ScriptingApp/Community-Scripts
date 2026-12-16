import { Text, Gauge } from "scripting";
import { formatBytes } from "../util/format";

export function View({ data }: any) {
  const { flowInfo } = data.data;
  const { total: t, used: u } = flowInfo.totalAmount;
  const total = Number(t);
  const used = Number(u);
  const { value, unit } = formatBytes(total - used);

  return (
    <Gauge
      gaugeStyle="accessoryCircular"
      min={0}
      max={total}
      value={used}
      tint={"tertiaryLabel"}
      label={<Text foregroundStyle="secondaryLabel">{unit}</Text>}
      currentValueLabel={
        <Text>{value < 10 ? (Math.trunc(value * 10) / 10).toFixed(1) : Math.floor(value)}</Text>
      }
    />
  );
}
