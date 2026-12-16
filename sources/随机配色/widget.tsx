// @ts-nocheck
// 文件: widget.tsx
// 功能:
//  - 从 colors.json 随机选一组 {color1,color2,color3,color4}
//  - 一行4个等宽彩色块
//  - 每块底部居中显示该块的 HEX（大写）
//  - 深色块用白字，浅色块用黑字
//  - 圆角整体容器
//
// 说明:
//  - foregroundStyle + children 是 Widget 环境下安全的文字写法
//  - background={hex} 是我们已经确认可正常填色的写法
//  - @ts-nocheck 防止类型报错阻塞构建

import {
  Widget,
  VStack,
  HStack,
  ZStack,
  Text,
  Spacer,
  Script,
} from "scripting"

import palettes from "./colors.json"

const SHOW_HEX = false //显示色彩值 true

// ---------- 颜色亮度 & 黑/白字判断 ----------
function hexToRGB(hex: string) {
  const h = hex.replace("#", "")
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

function luminance(bgHex: string) {
  const { r, g, b } = hexToRGB(bgHex)
  // 亮度公式：接近人眼感知
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function isDark(bgHex: string) {
  return luminance(bgHex) < 128
}

function textColorFor(bgHex: string) {
  return isDark(bgHex) ? "#FFFFFF" : "#000000"
}

// ---------- 随机选出一组 palette ----------
function pickRandomPalette() {
  if (!Array.isArray(palettes) || palettes.length === 0) {
    // 兜底，防止 colors.json 文件为空或异常
    return {
      color1: "#00211B",
      color2: "#4FAE82",
      color3: "#B4D5AE",
      color4: "#DFE8BF",
    }
  }
  const i = Math.floor(Math.random() * palettes.length)
  return palettes[i]
}

const chosen = pickRandomPalette()

// ---------- 单个色块 ----------
function ColorBlock({ hex }: { hex: string }) {
  const label = SHOW_HEX ? hex.toUpperCase() : ""
  const textColor = textColorFor(hex)

  return (
    <ZStack
      background={hex as any}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
    >
      <VStack
        spacing={0}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        padding={{ top: 8, bottom: 8, leading: 6, trailing: 6 }}
      >
        <Spacer />
        <HStack spacing={0}>
          <Spacer />
          <Text
            foregroundStyle={textColor as any}
            font={{ name: "system", size: 10 }}
            lineLimit={1}
          >
            {label}
          </Text>
          <Spacer />
        </HStack>
      </VStack>
    </ZStack>
  )
}

// ---------- 主视图（整行四色，圆角卡片） ----------
function PaletteWidgetView() {
  return (
    <VStack
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      padding={12}
    >
      <HStack
        spacing={0}
        frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
        clipShape={{
          type: "rect",
          cornerRadius: 20,
          style: "continuous",
        }}
      >
        <ColorBlock hex={chosen.color1} />
        <ColorBlock hex={chosen.color2} />
        <ColorBlock hex={chosen.color3} />
        <ColorBlock hex={chosen.color4} />
      </HStack>
    </VStack>
  )
}

// ---------- 入口 ----------
Widget.present(<PaletteWidgetView />)
Script.exit()