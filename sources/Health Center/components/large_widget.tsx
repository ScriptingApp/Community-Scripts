import { VStack, HStack, Text, Spacer, Color, Widget, Image, Button } from "scripting"
import { StressLevel } from "../utils/stress"
import { i18n } from "../i18n"
import { RefreshWidgetIntent } from "../app_intents"

interface LargeWidgetProps {
  hrvValue: number | null
  heartRate: number | null
  hrvBaseline: number | null
  hrBaseline: number | null
  level: StressLevel | null
  updateTime: Date
  gradient: { top: Color; bottom: Color }
  status: string
  statusIcon: string
  // 今日活动数据
  steps: number | null
  activeEnergy: number | null
  standHours: number | null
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

export function LargeWidget({
  hrvValue,
  heartRate,
  hrvBaseline,
  hrBaseline,
  level,
  updateTime,
  gradient,
  status,
  statusIcon,
  steps,
  activeEnergy,
  standHours,
}: LargeWidgetProps) {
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
      spacing={0}
    >
      {/* 顶部状态栏 */}
      <HStack alignment="center" spacing={8}>
        <Image
          systemName={statusIcon}
          font={{ name: "system", size: 22 }}
          foregroundStyle="white"
        />
        <Text
          font="title2"
          fontWeight="bold"
          foregroundStyle="white"
        >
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
            background={{ color: "white", opacity: 0.2 }}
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

      <Spacer minLength={12} />

      {/* 核心健康指标区域 */}
      <VStack
        padding={{ leading: 18, trailing: 18, top: 16, bottom: 16 }}
        background={{ color: "white", opacity: 0.25 }}
        clipShape={{ type: "rect", cornerRadius: 20 }}
        spacing={12}
      >
        {/* HRV 指标 */}
        <HStack spacing={12} alignment="center">
          <Image
            systemName="bolt.heart.fill"
            font={{ name: "system", size: 26 }}
            foregroundStyle="white"
          />
          <VStack spacing={2} alignment="leading">
            <HStack spacing={6} alignment="firstTextBaseline">
              <Text
                font={{ name: "system", size: 36 }}
                fontWeight="bold"
                foregroundStyle="white"
              >
                {hrvValue != null ? hrvValue.toFixed(0) : "—"}
              </Text>
              <Text
                font={{ name: "system", size: 16 }}
                foregroundStyle="white"
                opacity={0.9}
              >
                {i18n.units.ms}
              </Text>
            </HStack>
            {hrvBaselineHint.text ? (
              <Text font="caption2" foregroundStyle="white" opacity={0.85}>
                {hrvBaselineHint.text}
              </Text>
            ) : null}
          </VStack>
          <Spacer />
        </HStack>

        {/* 分隔线 */}
        <HStack
          frame={{ height: 1 }}
          background={{ color: "white", opacity: 0.2 }}
        />

        {/* 心率指标 */}
        <HStack spacing={12} alignment="center">
          <Image
            systemName="waveform.path.ecg"
            font={{ name: "system", size: 26 }}
            foregroundStyle="white"
          />
          <VStack spacing={2} alignment="leading">
            <HStack spacing={6} alignment="firstTextBaseline">
              <Text
                font={{ name: "system", size: 36 }}
                fontWeight="bold"
                foregroundStyle="white"
              >
                {heartRate != null ? heartRate.toFixed(0) : "—"}
              </Text>
              <Text
                font={{ name: "system", size: 16 }}
                foregroundStyle="white"
                opacity={0.9}
              >
                {i18n.units.bpm}
              </Text>
            </HStack>
            {hrBaselineHint.text ? (
              <Text font="caption2" foregroundStyle="white" opacity={0.85}>
                {hrBaselineHint.text}
              </Text>
            ) : null}
          </VStack>
          <Spacer />
        </HStack>
      </VStack>

      <Spacer minLength={12} />

      {/* 今日活动数据标题 */}
      <HStack>
        <Text
                  font={{ name: "system", size: 13 }}
                  fontWeight="semibold"
                  foregroundStyle="white"
                  opacity={0.85}
                >
                  {i18n.activity.title}
                </Text>
        <Spacer />
      </HStack>

      <Spacer minLength={8} />

      {/* 今日活动数据卡片 */}
      <HStack
        padding={{ leading: 18, trailing: 18, top: 14, bottom: 14 }}
        background={{ color: "white", opacity: 0.2 }}
        clipShape={{ type: "rect", cornerRadius: 18 }}
        spacing={0}
      >
        {/* 步数 */}
        <VStack spacing={6} alignment="leading">
          <HStack spacing={6} alignment="center">
            <Image
              systemName="figure.walk"
              font={{ name: "system", size: 16 }}
              foregroundStyle="white"
              opacity={0.9}
            />
            <Text font="caption" foregroundStyle="white" opacity={0.85}>
                          {i18n.activity.steps}
                        </Text>
          </HStack>
          <Text
            font={{ name: "system", size: 22 }}
            fontWeight="semibold"
            foregroundStyle="white"
          >
            {steps != null ? steps.toLocaleString() : "—"}
          </Text>
        </VStack>

        <Spacer />

        {/* 活动能量 */}
        <VStack spacing={6} alignment="center">
          <HStack spacing={6} alignment="center">
            <Image
              systemName="flame.fill"
              font={{ name: "system", size: 16 }}
              foregroundStyle="white"
              opacity={0.9}
            />
            <Text font="caption" foregroundStyle="white" opacity={0.85}>
                          {i18n.activity.calories}
                        </Text>
          </HStack>
          <HStack spacing={3} alignment="firstTextBaseline">
            <Text
              font={{ name: "system", size: 22 }}
              fontWeight="semibold"
              foregroundStyle="white"
            >
              {activeEnergy != null ? Math.round(activeEnergy) : "—"}
            </Text>
            <Text font="caption2" foregroundStyle="white" opacity={0.75}>
                          {i18n.units.kcal}
                        </Text>
          </HStack>
        </VStack>

        <Spacer />

        {/* 站立小时数 */}
        <VStack spacing={6} alignment="trailing">
          <HStack spacing={6} alignment="center">
            <Image
              systemName="figure.stand"
              font={{ name: "system", size: 16 }}
              foregroundStyle="white"
              opacity={0.9}
            />
            <Text font="caption" foregroundStyle="white" opacity={0.85}>
                          {i18n.activity.stand}
                        </Text>
          </HStack>
          <HStack spacing={3} alignment="firstTextBaseline">
            <Text
              font={{ name: "system", size: 22 }}
              fontWeight="semibold"
              foregroundStyle="white"
            >
              {standHours != null ? standHours : "—"}
            </Text>
            <Text font="caption2" foregroundStyle="white" opacity={0.75}>
                          {i18n.units.hours}
                        </Text>
          </HStack>
        </VStack>
      </HStack>

      <Spacer />
    </VStack>
  )
}