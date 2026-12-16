import { Rectangle, useEffect } from "scripting"
import type { VirtualNode } from "scripting"

// 在背景被动读取宽度，不作为整页布局的父容器。
// 所在容器须允许 minWidth: 0，避免旧测量宽度反向阻止容器缩窄。
export const ReportWidth = ({ width, onWidth }: { width: number; onWidth: (width: number) => void }): VirtualNode => {
 const measured = Math.round(width * 2) / 2
 useEffect(() => { if (Number.isFinite(measured) && measured > 0) onWidth(measured) }, [measured])
 return <Rectangle fill="clear" allowsHitTesting={false} />
}
