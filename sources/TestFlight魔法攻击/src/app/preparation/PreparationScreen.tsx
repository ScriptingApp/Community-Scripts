import { Button, Circle, GeometryReader, HStack, Image, ProgressView, RoundedRectangle, ScrollView, Spacer, Text, VStack, ZStack } from "scripting"
import type { VirtualNode } from "scripting"
import { ThemeContext, themes, useTheme, type Appearance } from "../../theme"
import { useAppearance } from "../../theme/useAppearance"
import { PageBackground } from "../chrome/PageBackground"
import { useBusState } from "../../hooks/useBusState"
import type { PreparationProgress } from "../../rsd/developerImage/progress"
import type { PreparationController } from "./controller"

const commit = (change: () => void): void => change()
const titles = { idle: "准备就绪", download: "下载开发者镜像", verify: "校验镜像完整性", sign: "获取设备签名", upload: "上传至本机", mount: "挂载开发者镜像", services: "等待服务就绪", error: "准备尚未完成" } as const
const steps = ["下载", "签名", "挂载"]
const stepIndex = (stage: PreparationProgress["stage"]): number => stage === "download" || stage === "verify" ? 0 : stage === "sign" ? 1 : 2
const bytes = (value: number): string => `${(value / 1048576).toFixed(1)} MB`

// 展示组件可注入固定状态做原生截图，不调用下载、配对或设备接口。
export const PreparationReadout = ({ value, retry, dismiss, compact = false }: { value: PreparationProgress; retry: () => void; dismiss: () => void; compact?: boolean }): VirtualNode => {
  const theme = useTheme()
  const transfer = value.stage === "download" || value.stage === "upload"
  const fraction = value.total && transfer ? Math.max(0, Math.min(1, (value.completed ?? 0) / value.total)) : undefined
  const failed = value.stage === "error"
  return <VStack alignment="leading" spacing={compact ? 12 : 24}>
    <HStack alignment="center" spacing={12}>
      <Text font={{ name: "PingFangSC-Medium", size: compact ? 17 : 19 }} accessibilityAddTraits="isHeader">{titles[value.stage]}</Text>
      <Spacer />
      {failed ? <Image systemName="exclamationmark.circle" foregroundStyle={theme.statusDanger} font={21} accessibilityHidden /> : <ProgressView controlSize="small" tint={theme.accent} />}
    </HStack>
    {failed ? <Text font={{ name: "PingFangSC-Regular", size: 14 }} foregroundStyle={theme.statusDanger} lineSpacing={5} textSelection>{value.error ?? "请检查网络连接后重试"}</Text> : <VStack alignment="leading" spacing={14}>
      <HStack alignment="firstTextBaseline" spacing={6}>
        <Text font={{ name: "Baskerville", size: compact ? 42 : 68 }} foregroundStyle={theme.textPrimary} contentTransition="numericText">{fraction === undefined ? "—" : String(Math.floor(fraction * 100))}</Text>
        {fraction !== undefined ? <Text font={{ name: "Baskerville-Italic", size: 25 }} foregroundStyle={theme.textSecondary}>%</Text> : null}
        <Spacer />
        <Text font={{ name: "Menlo-Regular", size: 11 }} foregroundStyle={theme.textSecondary}>{fraction !== undefined ? `${bytes(value.completed ?? 0)} / ${bytes(value.total ?? 0)}` : "安全连接 · 本机准备"}</Text>
      </HStack>
      <GeometryReader frame={{ height: 5 }}>{geometry => <ZStack alignment="leading">
        <RoundedRectangle cornerRadius={3} fill={theme.surfaceRecessed} />
        <RoundedRectangle cornerRadius={3} fill={theme.accent} frame={{ width: fraction === undefined ? geometry.size.width * 0.12 : geometry.size.width * fraction }}
          animation={{ animation: Animation.linear(0.08), value: fraction ?? 0 }} />
      </ZStack>}</GeometryReader>
    </VStack>}
    {!failed ? <HStack spacing={0}>{steps.map((step, i) => <HStack key={step} spacing={7} frame={{ maxWidth: Infinity, alignment: i === 2 ? "trailing" : "leading" }}>
      <Circle fill={i <= stepIndex(value.stage) ? theme.accent : theme.border} frame={{ width: 5, height: 5 }} accessibilityHidden />
      <Text font={{ name: "PingFangSC-Regular", size: 13 }} foregroundStyle={i === stepIndex(value.stage) ? theme.textPrimary : theme.textSecondary}>{step}</Text>
    </HStack>)}</HStack> : null}
    {failed ? <HStack spacing={12}>
      <Button action={retry} buttonStyle="plain" frame={{ maxWidth: Infinity, minHeight: 48 }} background={theme.actionPrimaryBackground} clipShape={{ type: "rect", cornerRadius: 16 }} foregroundStyle={theme.actionPrimaryForeground}><Text font={15}>重新尝试</Text></Button>
      <Button action={dismiss} buttonStyle="plain" frame={{ maxWidth: Infinity, minHeight: 48 }} background={theme.actionSecondaryBackground} clipShape={{ type: "rect", cornerRadius: 16 }}><Text font={15}>返回配置</Text></Button>
    </HStack> : <Button action={dismiss} buttonStyle="plain" frame={{ minHeight: 44 }} foregroundStyle={theme.textSecondary}><Text font={13}>稍后准备，先进入配置</Text></Button>}
  </VStack>
}
const LiveReadout = ({ controller, compact }: { controller: PreparationController; compact: boolean }): VirtualNode => <PreparationReadout compact={compact} value={useBusState(controller.progress, commit)} retry={controller.retry} dismiss={controller.dismiss} />

export const PreparationScreen = ({ controller, sample, appearance }: { controller?: PreparationController; sample?: PreparationProgress; appearance?: Appearance }): VirtualNode => {
  const { scheme } = useAppearance(appearance)
  const theme = themes[scheme]
  return <ThemeContext.Provider value={theme}><GeometryReader>{geometry => {
    const inset = geometry.size.width < 440 ? 28 : 44
    const compact = geometry.size.height < 500
    const vertical = compact ? 20 : 44
    return <ScrollView frame={{ maxWidth: Infinity, maxHeight: Infinity }} background={<PageBackground />} preferredColorScheme={scheme}>
      <VStack alignment="leading" spacing={0} foregroundStyle={theme.textPrimary}
        frame={{ width: Math.max(1, Math.min(420, geometry.size.width - inset * 2)), minHeight: Math.max(1, geometry.size.height - vertical * 2), alignment: "center" }} padding={{ vertical }}>
        <HStack spacing={8} padding={{ bottom: compact ? 12 : 34 }}>
          <Image systemName="sparkle" font={14} foregroundStyle={theme.accent} accessibilityHidden />
          <Text font={{ name: "Menlo-Regular", size: 10 }} kerning={2} foregroundStyle={theme.textSecondary}>TESTFLIGHT RELAY</Text>
        </HStack>
        <Text font={{ name: "Baskerville-Italic", size: compact ? 40 : geometry.size.width < 350 ? 55 : 66 }} padding={{ bottom: compact ? 8 : 16 }}>Preparing.</Text>
        <Text font={{ name: "PingFangSC-Regular", size: 14 }} foregroundStyle={theme.textSecondary} lineSpacing={5} padding={{ bottom: compact ? 16 : 42 }}>{"为本机准备启动环境。\n镜像只需下载一次，后续自动复用。"}</Text>
        {sample ? <PreparationReadout compact={compact} value={sample} retry={() => {}} dismiss={() => {}} /> : controller ? <LiveReadout compact={compact} controller={controller} /> : null}
        {!compact ? <Text font={{ name: "PingFangSC-Regular", size: 12 }} foregroundStyle={theme.textSecondary} lineSpacing={5} padding={{ top: 44 }}>{"镜像完整性校验通过后才会使用。\n设备已就绪时，下次直接进入。"}</Text> : null}
      </VStack>
    </ScrollView>
  }}</GeometryReader></ThemeContext.Provider>
}
