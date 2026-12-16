import { VStack, HStack, Text, Spacer, Image, Color, Widget, Button } from "scripting"
import { StressLevel } from "../utils/stress"
import { RefreshWidgetIntent } from "../app_intents"

type SmallWidgetProps = {
  hrvValue: number | null
  level: StressLevel | null
  updateTime: Date
  gradient: { top: Color; bottom: Color }
  status: string
  statusIcon: string
}

export function SmallWidget(props: SmallWidgetProps) {
  const { hrvValue, updateTime, gradient, status, statusIcon } = props

  // 格式化更新时间
  const timeStr = `${updateTime.getHours().toString().padStart(2, "0")}:${updateTime.getMinutes().toString().padStart(2, "0")}`

  return <VStack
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
    <HStack
      alignment="center"
      spacing={6}
      overlay={{
        alignment: "trailing",
        content: <Button
          intent={RefreshWidgetIntent(undefined)}
          buttonStyle="plain"
        >
          <HStack
            padding={{
              leading: 6,
              trailing: 6,
              top: 4,
              bottom: 4,
            }}
            background={{ color: "white", opacity: 0.2 }}
            clipShape={{ type: "capsule", style: "continuous" }}
          >
            <Image
              systemName="arrow.clockwise"
              font={{ name: "system", size: 11 }}
              foregroundStyle="white"
            />
          </HStack>
        </Button>
      }}
    >
      <Image
        systemName={statusIcon}
        font={{ name: "system", size: 17 }}
        foregroundStyle="white"
      />
      <Text
        font={"subheadline"}
        fontWeight={"semibold"}
        foregroundStyle="white"
      >
        {status}
      </Text>
      <Spacer />
    </HStack>

    <Spacer />



    <VStack spacing={6}>
      {/* HRV 主卡片 */}
      <VStack
        padding={{ leading: 12, trailing: 12, top: 10, bottom: 10 }}
        background={{ color: "white", opacity: 0.26 }}
        clipShape={{ type: "rect", cornerRadius: 16 }}
        spacing={0}
      >
        <HStack spacing={8} alignment="center">
          <Image
            systemName="bolt.heart.fill"
            font={{ name: "system", size: 16 }}
            foregroundStyle="white"
          />
          <HStack spacing={3} alignment="firstTextBaseline">
            <Text
              font={{ name: "system", size: 28 }}
              fontWeight="bold"
              foregroundStyle="white"
            >
              {hrvValue != null ? Math.round(hrvValue) : "—"}
            </Text>
            <Text
              font={{ name: "system", size: 13 }}
              foregroundStyle="white"
              opacity={0.8}
            >
              ms
            </Text>
          </HStack>
        </HStack>
      </VStack>

      {/* 底部时间居中显示 */}
      <HStack>
        <Spacer />
        <Text font="caption" foregroundStyle="white" opacity={0.65}>
          {timeStr}
        </Text>
        <Spacer />
      </HStack>
    </VStack>


    <Spacer />


  </VStack>
}