// Self-contained README example; compiled by project typecheck.
import { VStack } from "scripting"
import { PaperDivider } from "./index"
export function Dividers() {
  return <VStack spacing={24}>
    <PaperDivider color="#D8D2C8" />
    <PaperDivider crease={{ depth: 6, shadow: "#302D2928", highlight: "#FFFFFFDD",
      profile: [0.3, 0.5, 0.72] }} />
  </VStack>
}
