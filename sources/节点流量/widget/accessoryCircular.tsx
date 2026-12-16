import { Text, Gauge } from "scripting";
import { formatBytes } from "../util/format";

export function View({ api }: { api: any }) {
  const remain = formatBytes(api.total - (api.upload + api.download));
  const value = remain.value;

  return (
    <Gauge
      gaugeStyle="accessoryCircular"
      min={0}
      max={api.total}
      value={api.upload + api.download}
      tint={{ color: "tertiaryLabel", opacity: 1 }}
      currentValueLabel={
        <Text>{value < 10 ? value.toFixed(1) : Math.floor(value)}</Text>
      }
      label={<Text foregroundStyle="secondaryLabel">{remain.unit}</Text>}
    />
  );
}
