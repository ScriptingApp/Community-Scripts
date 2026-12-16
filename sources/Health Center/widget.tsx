import { Widget } from "scripting"
import { fetchLatestAndBaselines } from "./utils/health"
import { fetchTodayActivity } from "./utils/activity"
import { analyzeStress, StressLevel } from "./utils/stress"
import { SmallWidget } from "./components/small_widget"
import { MediumWidget } from "./components/medium_widget"
import { LargeWidget } from "./components/large_widget"
import { Color } from "scripting"
import { i18n } from "./i18n"

// 背景渐变色方案（根据 HRV 压力等级）
const levelGradient: Record<StressLevel, { top: Color; bottom: Color }> = {
  [StressLevel.Excellent]: { top: "systemGreen" as Color, bottom: "systemTeal" as Color },
  [StressLevel.Good]: { top: "systemMint" as Color, bottom: "systemCyan" as Color },
  [StressLevel.Warning]: { top: "systemOrange" as Color, bottom: "systemYellow" as Color },
  [StressLevel.Overload]: { top: "systemPink" as Color, bottom: "systemRed" as Color },
}

// 状态图标映射
const statusIconMap: Record<StressLevel, string> = {
  [StressLevel.Excellent]: "figure.gymnastics",
  [StressLevel.Good]: "face.smiling",
  [StressLevel.Warning]: "exclamationmark.triangle.fill",
  [StressLevel.Overload]: "exclamationmark.octagon.fill",
}

// 状态文本映射
const statusTextMap: Record<StressLevel, string> = {
  [StressLevel.Excellent]: i18n.stress.excellent,
  [StressLevel.Good]: i18n.stress.good,
  [StressLevel.Warning]: i18n.stress.warning,
  [StressLevel.Overload]: i18n.stress.overload,
}

async function main() {
  console.log("[INFO] 开始加载 HRV & 心率数据...")
  
  const { hrv, hr } = await fetchLatestAndBaselines()
  const hrvValue = hrv.latest
  const heartRate = hr.latest
  const hrvBaseline = hrv.baseline7d
  const hrBaseline = hr.baseline7d

  console.log(`[INFO] HRV latest/baseline: ${hrvValue} ${hrvBaseline}`)
  console.log(`[INFO] HR latest/baseline: ${heartRate} ${hrBaseline}`)

  // 计算压力等级
  const level = analyzeStress(hrvValue)

  // 获取今日活动数据（仅大号组件需要）
  const widgetFamily = Widget.family
  let steps: number | null = null
  let activeEnergy: number | null = null
  let standHours: number | null = null
  
  if (widgetFamily === "systemLarge") {
    const activityData = await fetchTodayActivity()
    steps = activityData.steps
    activeEnergy = activityData.activeEnergy
    standHours = activityData.standHours
    console.log(`[INFO] 今日活动: 步数=${steps}, 卡路里=${activeEnergy}, 站立=${standHours}`)
  }

  const updateTime = new Date()
  
  const gradient = level 
    ? levelGradient[level] 
    : { top: "systemGray5" as Color, bottom: "systemGray4" as Color }
  
  const status = level 
    ? statusTextMap[level]
    : i18n.stress.noData
  
  const statusIcon = level 
    ? statusIconMap[level]
    : "questionmark.circle"

  // 根据 Widget.family 渲染不同尺寸的组件
  if (widgetFamily === "systemSmall") {
    Widget.present(
      <SmallWidget
        hrvValue={hrvValue}
        level={level}
        updateTime={updateTime}
        gradient={gradient}
        status={status}
        statusIcon={statusIcon}
      />
    )
  } else if (widgetFamily === "systemMedium") {
    Widget.present(
      <MediumWidget
        hrvValue={hrvValue}
        heartRate={heartRate}
        hrvBaseline={hrvBaseline}
        hrBaseline={hrBaseline}
        level={level}
        updateTime={updateTime}
        gradient={gradient}
        status={status}
        statusIcon={statusIcon}
      />
    )
  } else {
    // systemLarge
    Widget.present(
      <LargeWidget
        hrvValue={hrvValue}
        heartRate={heartRate}
        hrvBaseline={hrvBaseline}
        hrBaseline={hrBaseline}
        level={level}
        updateTime={updateTime}
        gradient={gradient}
        status={status}
        statusIcon={statusIcon}
        steps={steps}
        activeEnergy={activeEnergy}
        standHours={standHours}
      />
    )
  }
}

main()