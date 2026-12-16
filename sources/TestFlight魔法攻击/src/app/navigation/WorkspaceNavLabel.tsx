import { HStack, Image, Text } from "scripting"
import type { Color, VirtualNode } from "scripting"
export const workspaceItems = [ ["relay", "中转配置", "arrow.left.arrow.right"], ["accounts", "账号管理", "person.crop.rectangle"] ] as const
// 普通文字与 mask 使用相同的侧栏几何，不持有颜色切换状态。
export const WorkspaceNavLabel = ({ title, icon, width, color }: { title: string; icon: string; width: number; color: Color }): VirtualNode =>
 <HStack spacing={7} frame={{ width, height: 44 }} foregroundStyle={color} contentShape={{ type: "rect", cornerRadius: 11 }}>
   <Image systemName={icon} font={15} accessibilityHidden />
   <Text font={{ name: "PingFangSC-Regular", size: 11 }}>{title}</Text>
 </HStack>
