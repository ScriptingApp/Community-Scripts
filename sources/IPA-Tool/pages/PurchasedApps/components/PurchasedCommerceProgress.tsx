import { ProgressView } from "scripting"
import { useCommerceProgress } from "../hooks/useCommerceProgress"

export default function PurchasedCommerceProgress({ owner, label }: { owner: symbol; label: string }) {
  const progress = useCommerceProgress(owner)
  if (!progress) return null
  return (
    <ProgressView progressViewStyle="linear" value={progress.completed} total={progress.total}
      transition={Transition.opacity()} padding={{ horizontal: 15, vertical: 4 }}
      allowsHitTesting={false} accessibilityLabel={label} />
  )
}
