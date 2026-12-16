import { Text, Gauge, Image } from "scripting";
import { api } from "../class/api";

export function View() {
  const value = Object.values(api.data as any).reduce<number>(
    (s, { credits_used }: any) => s + Number(credits_used),
    0,
  );
  return (
    <Gauge
      gaugeStyle={"accessoryCircular"}
      min={0}
      max={api.all}
      value={value}
      tint={"tertiaryLabel"}
      label={<Image systemName={"cloud.fill"} foregroundStyle="secondaryLabel" />}
      currentValueLabel={<Text>{(api.all - value).toFixed(1)}</Text>}
    />
  );
}
