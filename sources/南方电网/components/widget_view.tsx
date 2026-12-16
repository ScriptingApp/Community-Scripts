import { HStack, Image, RoundedRectangle, Text, VStack, Widget, ZStack } from "scripting"
import { SCRIPT_ACCENT } from "../constants"
import type { WidgetData } from "../types"
import { formatAmount, formatKwh, maskAccountNumber } from "../utils/format"

export function WidgetView({ data }: { data: WidgetData }) {
  if (Widget.family === "systemMedium" || Widget.family === "systemLarge") {
    return <MediumWidgetView data={data} />
  }

  if (Widget.family === "accessoryRectangular" || Widget.family === "accessoryInline") {
    return <AccessoryWidgetView data={data} />
  }

  return <SmallWidgetView data={data} />
}

export function WidgetErrorView({ message }: { message: string }) {
  return <ZStack
    frame={Widget.displaySize}
    widgetBackground={{
      color: "#0B1930",
      gradient: true,
    }}
  >
    <VStack alignment="leading" spacing={6} padding={12}>
      <HStack spacing={6}>
        <Image systemName="exclamationmark.triangle.fill" foregroundStyle="systemOrange" />
        <Text foregroundStyle="white" font="headline">南方电网</Text>
      </HStack>
      <Text foregroundStyle="rgba(255,255,255,0.85)" font="footnote" lineLimit={4}>
        {message}
      </Text>
    </VStack>
  </ZStack>
}

function SmallWidgetView({ data }: { data: WidgetData }) {
  return <ZStack
    frame={Widget.displaySize}
    widgetBackground={{
      color: "#0B1930",
      gradient: true,
    }}
  >
    <VStack alignment="leading" spacing={6} padding={12} foregroundStyle="white">
      <Text font="caption" foregroundStyle="rgba(255,255,255,0.7)">南方电网</Text>
      <Text font="headline" lineLimit={1}>{maskAccountNumber(data.account.accountNumber)}</Text>
      <Text font="title2" fontWeight="bold">{formatAmount(data.balance)}</Text>
      <Text font="caption" foregroundStyle="rgba(255,255,255,0.72)">
        本月 {formatKwh(data.monthTotalKwh)}
      </Text>
      <Text font="caption2" foregroundStyle="rgba(255,255,255,0.6)">
        昨日 {formatKwh(data.yesterdayKwh)}
      </Text>
    </VStack>
  </ZStack>
}

function MediumWidgetView({ data }: { data: WidgetData }) {
  const width = Widget.displaySize.width
  const height = Widget.displaySize.height
  const outerPadding = width < 340 ? 10 : 12
  const rowGap = width < 340 ? 6 : 8
  const headerHeight = Math.max(40, Math.min(54, Math.floor(height * 0.22)))
  const showLatest = height >= 160
  const footerHeight = showLatest ? 14 : 0
  const cardAreaHeight = height - outerPadding * 2 - headerHeight - footerHeight - rowGap * (showLatest ? 3 : 2)
  const cardHeight = Math.max(46, Math.floor(cardAreaHeight / 2))
  const headerTitle = data.account.address || "南方电网"
  const latestText = data.latestDay
    ? `最新日 ${data.latestDay.date} · ${formatKwh(data.latestDay.kwh)} · ${formatAmount(data.latestDay.charge)}`
    : "最新日电量暂未返回"

  return <ZStack
    frame={Widget.displaySize}
    widgetBackground={{
      color: "#0B1930",
      gradient: true,
    }}
  >
    <VStack
      alignment="leading"
      spacing={rowGap}
      padding={{ horizontal: outerPadding, vertical: outerPadding }}
      foregroundStyle="white"
      frame={Widget.displaySize}
    >
      <VStack
        alignment="leading"
        spacing={1}
        frame={{ minHeight: headerHeight, alignment: "leading" }}
      >
        <Text
          font={width < 340 ? 13 : 14}
          fontWeight="semibold"
          lineLimit={2}
          minScaleFactor={0.68}
        >
          {headerTitle}
        </Text>
        <Text
          font="caption2"
          foregroundStyle="rgba(255,255,255,0.65)"
          lineLimit={1}
          minScaleFactor={0.7}
        >
          缴费号 {maskAccountNumber(data.account.accountNumber)}
        </Text>
      </VStack>

      <HStack spacing={8}>
        <MetricCard title="余额" value={formatAmount(data.balance)} compact height={cardHeight} />
        <MetricCard title="欠费" value={formatAmount(data.arrears)} compact height={cardHeight} />
      </HStack>

      <HStack spacing={8}>
        <MetricCard title="当月电量" value={formatKwh(data.monthTotalKwh)} compact height={cardHeight} />
        <MetricCard title="当月电费" value={formatAmount(data.monthTotalCharge)} compact height={cardHeight} />
      </HStack>

      {showLatest ? (
        <Text
          font="caption2"
          foregroundStyle="rgba(255,255,255,0.72)"
          lineLimit={1}
          minScaleFactor={0.75}
        >
          {latestText}
        </Text>
      ) : null}
    </VStack>
  </ZStack>
}

function AccessoryWidgetView({ data }: { data: WidgetData }) {
  return <VStack alignment="leading" spacing={2}>
    <Text font="caption2" foregroundStyle={SCRIPT_ACCENT}>南方电网</Text>
    <Text font="caption">{formatAmount(data.balance)}</Text>
    <Text font="caption2">本月 {formatKwh(data.monthTotalKwh)}</Text>
  </VStack>
}

function MetricCard({
  title,
  value,
  compact = false,
  height,
}: {
  title: string
  value: string
  compact?: boolean
  height?: number
}) {
  return <VStack
    alignment="leading"
    spacing={compact ? 2 : 4}
    padding={compact ? { horizontal: 10, vertical: 7 } : 10}
    frame={{ maxWidth: Number.MAX_SAFE_INTEGER, minHeight: height, alignment: "leading" }}
    background={<RoundedRectangle fill="rgba(255,255,255,0.08)" cornerRadius={12} />}
  >
    <Text
      font={compact ? "caption2" : "caption"}
      foregroundStyle="rgba(255,255,255,0.62)"
      lineLimit={1}
    >
      {title}
    </Text>
    <Text
      font={compact ? 15 : "headline"}
      fontWeight="semibold"
      lineLimit={1}
      minScaleFactor={0.62}
    >
      {value}
    </Text>
  </VStack>
}
