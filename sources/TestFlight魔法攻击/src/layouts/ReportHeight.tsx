import { Rectangle, useEffect } from "scripting"
import type { VirtualNode } from "scripting"

export const ReportHeight = ({ height, onHeight }: { height: number; onHeight: (height: number) => void }): VirtualNode => {
  const measured = Math.round(height * 2) / 2
  useEffect(() => { if (Number.isFinite(measured) && measured > 0) onHeight(measured) }, [measured])
  return <Rectangle fill="clear" allowsHitTesting={false} />
}
