import { VStack, HStack, Text, Button, Image, Spacer, Menu, GeometryReader, RoundedRectangle } from "scripting"
import type { VirtualNode } from "scripting"
import type { RelayModel } from "../useRelay"
import { isPairTask, isImportVisible } from "../../../relay/task"
import { PrimaryAction, actionMetrics } from "./PrimaryAction"
import { useTheme } from "../../../theme"
import { typography } from "../../../typography"
import { PaperKicker } from "../../../PaperElements"
import { PairingSteps } from "./PairingSteps"
import { ReportHeight } from "../../../layouts/ReportHeight"
import { importFadeAnimation } from "../../../motion"
const stateTitles: Record<RelayModel["pairState"], string> = { idle: "首次配对", invalid: "记录异常", waiting: "等待确认", complete: "已配对", stopping: "正在停止", stopped: "已停止", failed: "配对未完成" }
export const PairingPanel = ({ model, height, contentInset = 20, wide = false, onNaturalHeight, onImportHeight, width }: { width: number; model: RelayModel; height?: number; contentInset?: number; wide?: boolean; onNaturalHeight: (height: number) => void; onImportHeight: (height: number) => void }): VirtualNode => {
 const theme = useTheme()
 const { hasPairing, recordState, busy, task, pairState, pairDevice, erase, stopAction, importRecord, exportRecord } = model
 const pairing = isPairTask(task), importVisible = isImportVisible(hasPairing, task)
 const failed = pairState === "failed" || pairState === "invalid"
 const active = pairState === "waiting" || pairState === "stopping"
 const settledColor = hasPairing ? theme.statusSuccess : theme.statusNeutral
 const statusColor = failed ? theme.statusDanger : active ? theme.statusActive : settledColor
 const action = async (): Promise<void> => { if (pairing) return stopAction(); if (hasPairing) return exportRecord(); await pairDevice() }
 return <VStack spacing={0} frame={{ maxWidth: Infinity, height, alignment: "top" }}>
   <VStack alignment="leading" spacing={0} padding={{ horizontal: contentInset, vertical: wide ? 28 : 24 }} fixedSize={{ horizontal: false, vertical: true }}
     background={<GeometryReader>{g => <ReportHeight height={g.size.height} onHeight={onNaturalHeight} />}</GeometryReader>}>
     <PaperKicker>A TRUSTED CONNECTION</PaperKicker>
     <HStack spacing={8} padding={{ top: 12, bottom: wide ? 28 : 24 }}>
       <Text font={wide ? { name: "PingFangSC-Regular", size: 22 } : typography.headline} kerning={0.5} accessibilityAddTraits="isHeader">建立设备信任</Text><Spacer minLength={0} />
       <Text font={{ name: "PingFangSC-Regular", size: 9 }} foregroundStyle={statusColor} padding={{ horizontal: 6, vertical: 4 }}
         overlay={<RoundedRectangle cornerRadius={7} stroke={theme.border} allowsHitTesting={false} />} contentTransition="opacity">{stateTitles[pairState]}</Text>
       {recordState !== "missing" ? <Button action={erase} role="destructive" buttonStyle="plain" disabled={busy} accessibilityLabel="删除本项目配对记录">
         <Image systemName="trash" font={13} foregroundStyle={theme.statusDanger} frame={{ width: 30, height: 30 }} />
       </Button> : null}
     </HStack>
     {hasPairing ? <Text font={typography.body} foregroundStyle={theme.textSecondary} padding={{ bottom: 24 }}>{model.name ? `${model.name} 的` : ""}配对记录已保存在本机，可以返回启动页使用。</Text> : <VStack spacing={0} padding={{ bottom: 24 }}><PairingSteps wide={wide} /></VStack>}
     <PrimaryAction width={width - contentInset * 2} title={pairing ? "停止配对" : hasPairing ? "导出配对内容" : "开始配对"} action={action} disabled={busy && !pairing || pairState === "stopping"} symbol={pairing ? "stop.fill" : hasPairing ? "square.and.arrow.up" : "arrow.up.right"} />
     <VStack spacing={0} padding={{ top: 7 }} frame={{ maxWidth: Infinity }} allowsHitTesting={importVisible} accessibilityHidden={!importVisible}
       background={<GeometryReader>{g => <ReportHeight height={g.size.height} onHeight={onImportHeight} />}</GeometryReader>}>
       <Menu disabled={busy || !importVisible} buttonStyle="plain" opacity={importVisible ? 1 : 0}
         animation={{ animation: importFadeAnimation(importVisible), value: importVisible }} frame={{ maxWidth: Infinity }}
         label={<HStack spacing={8} frame={{ width: width - contentInset * 2, height: 43 }} foregroundStyle={theme.actionSecondaryForeground}
           background={{ style: theme.actionSecondaryBackground, shape: { type: "rect", cornerRadius: actionMetrics.cornerRadius } }} contentShape={{ type: "rect", cornerRadius: actionMetrics.cornerRadius }}>
           <Spacer minLength={0} /><Text font={typography.utility}>导入已有配对</Text><Spacer minLength={0} />
         </HStack>}>
         <Button title="从文件导入" systemImage="doc" action={() => importRecord("file")} />
         <Button title="输入框导入" systemImage="text.cursor" action={() => importRecord("text")} />
       </Menu>
     </VStack>
   </VStack>
 </VStack>
}
