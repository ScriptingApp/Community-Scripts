import { HStack, Text, Button, ZStack, RoundedRectangle } from "scripting"
import type { VirtualNode } from "scripting"
import type { CardPager } from "./useCardPager"
import { useTheme } from "../../../theme"
import { typography } from "../../../typography"
export const SegmentBar = ({ pager, width }: { pager: CardPager; width: number }): VirtualNode => {
 const theme = useTheme(), segmentWidth = (width - 8) / 2
 return <ZStack alignment="topLeading" frame={{ width, height: 44 }}
   overlay={<RoundedRectangle cornerRadius={22} stroke={theme.border} allowsHitTesting={false} />}>
   <RoundedRectangle cornerRadius={18} fill={theme.selectionBackground} frame={{ width: segmentWidth, height: 36 }}
     offset={{ x: 4 + pager.progress * segmentWidth, y: 4 }} accessibilityHidden allowsHitTesting={false} />
   <HStack spacing={0} padding={{ horizontal: 4 }} frame={{ width, height: 44 }}>
     {["中转启动", "设备配对"].map((title, index) => <Button key={title} buttonStyle="plain" action={() => pager.slideTo(index as 0 | 1)}
       accessibilityValue={pager.progress === index ? "已选择" : "未选择"} accessibilityAddTraits={pager.progress === index ? "isSelected" : undefined}>
       <Text font={typography.utility} foregroundStyle={pager.progress === index ? theme.selectionForeground : theme.textSecondary} frame={{ width: segmentWidth, height: 44 }} contentShape="capsule">{title}</Text>
     </Button>)}
   </HStack>
 </ZStack>
}
