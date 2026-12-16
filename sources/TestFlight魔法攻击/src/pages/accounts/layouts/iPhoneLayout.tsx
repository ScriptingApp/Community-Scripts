import { HStack } from "scripting"
import type { VirtualNode } from "scripting"

// 无状态布局工厂：返回原HStack，并保留列表的子节点位置；不创建新的hook宿主。
export const iPhoneAccountsLayout = (content: VirtualNode): VirtualNode =>
  <HStack alignment="top" spacing={0} frame={{ maxWidth: Infinity, maxHeight: Infinity }}>
    {null}{null}{content}
  </HStack>
