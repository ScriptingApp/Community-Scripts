import { VStack, HStack, Text, Spacer, Color, Widget, Image, Button } from "scripting"
import { StressLevel } from "../utils/stress"
import { i18n } from "../i18n"
import { RefreshWidgetIntent } from "../app_intents"

interface MediumWidgetProps {
  hrvValue: number | null
  heartRate: number | null
  hrvBaseline: number | null
  hrBaseline: number | null
  level: StressLevel | null
  updateTime: Date
  gradient: { top: Color; bottom: Color }
  status: string
  statusIcon: string
}

function formatTime(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

function renderBaselineHint(
  value: number | null,
  baseline: number | null,
  betterIfLower: boolean,
): {
  text: string
  color: Color
} {
  if (value == null || baseline == null) return { text: "", color: "systemGray" }
  const diff = Math.round(Math.abs(value - baseline))
  const isPositive = betterIfLower ? value < baseline : value > baseline
  const isHigher = value > baseline
  const text =
    diff === 0
      ? ""
      : `${isHigher ? "↑" : "↓"} ${diff} ${isHigher ? i18n.labels.baselineHigher : i18n.labels.baselineLower}`
  const color: Color = isPositive ? "systemGreen" : "systemRed"
  return { text, color }
}

export function MediumWidget({
  hrvValue,
  heartRate,
  hrvBaseline,
  hrBaseline,
  level,
  updateTime,
  gradient,
  status,
  statusIcon,
}: MediumWidgetProps) {
  const timeString = formatTime(updateTime)
  const hrvBaselineHint = renderBaselineHint(hrvValue, hrvBaseline, false)
  const hrBaselineHint = renderBaselineHint(heartRate, hrBaseline, true)

  return (
    <VStack
      padding
      frame={Widget.displaySize}
      background={{
        gradient: [
          { color: gradient.top, location: 0 },
          { color: gradient.bottom, location: 1 },
        ],
        startPoint: { x: 0.5, y: 0 },
        endPoint: { x: 0.5, y: 1 },
      }}
    >
      {/* 顶部状态栏 */}
      <HStack alignment="center" spacing={8}>
        <Image
          systemName={statusIcon}
          font={{ name: "system", size: 18 }}
          foregroundStyle="white"
        />
        <Text font="headline" fontWeight="bold" foregroundStyle="white">
          {status}
        </Text>
        <Spacer />
        <Text font="caption" foregroundStyle="white" opacity={0.8}>
          {timeString}
        </Text>
        <Button
          intent={RefreshWidgetIntent(undefined)}
          buttonStyle="plain"
        >
          <HStack
            padding={{ leading: 8, trailing: 8, top: 6, bottom: 6 }}
            background={{ color: "white", opacity: 0.25 }}
            clipShape={{ type: "capsule", style: "continuous" }}
          >
            <Image
              systemName="arrow.clockwise"
              font={{ name: "system", size: 13 }}
              foregroundStyle="white"
            />
          </HStack>
        </Button>
      </HStack>

      <Spacer />

      {/* 横向排列两个卡片 */}
      <HStack spacing={12}>
        {/* HRV 卡片 */}
        <VStack
          padding={{ leading: 14, trailing: 14, top: 12, bottom: 12 }}
          background={{ color: "white", opacity: 0.28 }}
          clipShape={{ type: "rect", cornerRadius: 16 }}
          spacing={4}
        >
          <HStack spacing={8} alignment="center">
            <Image
              font={{ name: "system", size: 20 }}
              foregroundStyle="white"
              systemName="bolt.heart.fill"
            />
            <HStack spacing={4} alignment="firstTextBaseline">
              <Text
                font={{ name: "system", size: 28 }}
                fontWeight="bold"
                foregroundStyle="white"
              >
                {hrvValue != null ? hrvValue.toFixed(0) : "—"}
              </Text>
              <Text
                font={{ name: "system", size: 13 }}
                foregroundStyle="white"
                opacity={0.95}
              >
                {i18n.units.ms}
              </Text>
            </HStack>
          </HStack>
          {hrvBaselineHint.text ? (
            <Text font="caption2" foregroundStyle="white" opacity={0.9}>
              {hrvBaselineHint.text}
            </Text>
          ) : null}
        </VStack>

        {/* 心率卡片 */}
        <VStack
          padding={{ leading: 14, trailing: 14, top: 12, bottom: 12 }}
          background={{ color: "white", opacity: 0.28 }}
          clipShape={{ type: "rect", cornerRadius: 16 }}
          spacing={4}
        >
          <HStack spacing={8} alignment="center">
            <Image
              systemName="waveform.path.ecg"
              font={{ name: "system", size: 20 }}
              foregroundStyle="white"
            />
            <HStack spacing={4} alignment="firstTextBaseline">
              <Text
                font={{ name: "system", size: 28 }}
                fontWeight="bold"
                foregroundStyle="white"
              >
                {heartRate != null ? heartRate.toFixed(0) : "—"}
              </Text>
              <Text
                font={{ name: "system", size: 13 }}
                foregroundStyle="white"
                opacity={0.95}
              >
                {i18n.units.bpm}
              </Text>
            </HStack>
          </HStack>
          {hrBaselineHint.text ? (
            <Text font="caption2" foregroundStyle="white" opacity={0.9}>
              {hrBaselineHint.text}
            </Text>
          ) : null}
        </VStack>
      </HStack>

      <Spacer />
    </VStack>
  )
}