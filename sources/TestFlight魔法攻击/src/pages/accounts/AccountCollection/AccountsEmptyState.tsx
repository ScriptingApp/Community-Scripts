import { Button, HStack, Image, RoundedRectangle, Text, VStack, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../../theme"
import { typography } from "../../../typography"

type Props = { width: number; searching: boolean; failed: boolean; clearSearch: () => void; retry: () => void }

// 纸页只负责构图，不承载按钮、计时器或业务状态。
const EmptyAccountPages = ({ compact, searching, failed }: { compact: boolean; searching: boolean; failed: boolean }): VirtualNode => {
  const theme = useTheme()
  return <ZStack frame={{ width: 180, height: compact ? 164 : 192 }} accessibilityHidden allowsHitTesting={false}>
    <RoundedRectangle cornerRadius={18} fill={theme.surfaceRecessed} stroke={theme.border}
      frame={{ width: 126, height: 142 }} rotationEffect={-10} offset={{ x: -9, y: 2 }} />
    <VStack alignment="leading" spacing={16} padding={20} frame={{ width: 128, height: 148 }}
      background={{ style: theme.surface, shape: { type: "rect", cornerRadius: 18 } }}
      overlay={<RoundedRectangle cornerRadius={18} stroke={theme.border} />}
      shadow={{ color: theme.surfaceShadow, radius: 12, x: 0, y: 8 }} rotationEffect={7} offset={{ x: 12, y: -3 }}>
      {searching || failed ? <Image systemName={searching ? "magnifyingglass" : "arrow.clockwise"} font={30} foregroundStyle={theme.accent} />
        : <Text font={{ name: "Baskerville-Italic", size: 48 }} foregroundStyle={theme.accent}>@</Text>}
      <VStack alignment="leading" spacing={8}>
        <RoundedRectangle cornerRadius={2} fill={theme.textSecondary} opacity={0.24} frame={{ width: 69, height: 3 }} />
        <RoundedRectangle cornerRadius={2} fill={theme.textSecondary} opacity={0.13} frame={{ width: 46, height: 3 }} />
      </VStack>
    </VStack>
  </ZStack>
}

export const AccountsEmptyState = ({ width, searching, failed, clearSearch, retry }: Props): VirtualNode => {
  const theme = useTheme()
  const horizontal = width >= 520
  const title = failed ? "这一页，暂时没有取回。" : searching ? "没有找到这个账号" : "为你的商店，留一页。"
  const description = failed ? "连接中转服务后，再试一次。" : searching ? "换个 Apple ID、账号 ID 或商店地区，\n也可以清空搜索，查看全部账号。" : "从右上角添加 Apple ID，\n商店与 App 数据，会在这里有序归档。"
  const copy = <VStack alignment={horizontal ? "leading" : "center"} spacing={12} frame={{ maxWidth: Infinity }}>
    <Text font={horizontal ? typography.emptyHeadline : typography.emptyHeadlineCompact} kerning={0.5}
      multilineTextAlignment={horizontal ? "leading" : "center"} foregroundStyle={theme.textPrimary}>{title}</Text>
    <Text font={{ name: "PingFangSC-Regular", size: 13 }} lineSpacing={6} multilineTextAlignment={horizontal ? "leading" : "center"} foregroundStyle={theme.textSecondary}>{description}</Text>
    {searching || failed ? <Button action={failed ? retry : clearSearch} buttonStyle="plain"
      foregroundStyle={theme.accent} padding={{ top: 4 }}>
      <HStack spacing={7} frame={{ minHeight: 44 }} contentShape="rect">
        <Image systemName={failed ? "arrow.clockwise" : "xmark.circle"} font={13} accessibilityHidden />
        <Text font={{ name: "PingFangSC-Medium", size: 13 }}>{failed ? "重新加载" : "清空搜索"}</Text>
      </HStack>
    </Button> : null}
  </VStack>
  return <VStack spacing={0} padding={{ horizontal: horizontal ? 24 : 12, vertical: horizontal ? 36 : 28 }} frame={{ maxWidth: Infinity }}>
    {horizontal ? <HStack spacing={24}>
      <EmptyAccountPages compact={false} searching={searching} failed={failed} />{copy}
    </HStack> : <VStack spacing={24}>
      <EmptyAccountPages compact searching={searching} failed={failed} />{copy}
    </VStack>}
  </VStack>
}
