import { StartupLandmark } from "../../app/startup/context"
import { VStack, HStack, Text, Button, Spacer, Image, Menu, Rectangle } from "scripting"
import type { ColorScheme, VirtualNode } from "scripting"
import { PaperRule } from "../../PaperElements"
import { useTheme, type Appearance } from "../../theme"
import { typography } from "../../typography"
import { modalBackgroundBlur } from "../../motion"

export const pageToolbarHeight = (wide: boolean): number => (wide ? 68 : 66) + 1

type ToolbarProps = {
 width: number
 inset: number
 wide: boolean
 appearance: Appearance
 scheme: ColorScheme
 changeAppearance: (appearance: Appearance) => void
 obscured?: boolean
 blurred?: boolean
 transparentBackground?: boolean
 close: () => Promise<void>
}

export const PageToolbar = ({ width, inset, wide, appearance, scheme, changeAppearance, close, obscured, blurred, transparentBackground }: ToolbarProps): VirtualNode => {
 const theme = useTheme()
 const toolbarHeight = pageToolbarHeight(wide)
 return <VStack spacing={0} padding={{ horizontal: inset }} frame={{ width, height: toolbarHeight }}
         background={transparentBackground ? undefined : theme.background} {...(blurred === undefined && !obscured ? {} : { blur: { radius: (blurred ?? obscured) ? modalBackgroundBlur : 0, opaque: false } })} zIndex={obscured ? 0 : 200} accessibilityHidden={obscured || undefined} allowsHitTesting={obscured ? false : undefined}>
         <HStack spacing={8} frame={{ height: wide ? 68 : 66 }}>
           <Text font={{ name: "Menlo-Regular", size: wide ? 9 : 7 }} kerning={wide ? 2 : 1} foregroundStyle={theme.textSecondary} lineLimit={1}>THE PRIVATE CONNECTION</Text><Spacer minLength={0} />
           <HStack spacing={0}>
             <Menu buttonStyle="plain" accessibilityLabel="选择主题" accessibilityValue={appearance === "system" ? "跟随系统" : appearance === "dark" ? "夜间" : "白天"}
               label={<HStack spacing={8} frame={{ width: wide ? (appearance === "system" ? 102 : 80) : 44, height: 44 }} contentShape="rect" foregroundStyle={theme.textSecondary}>
                 <Image systemName={appearance === "system" ? "circle.lefthalf.filled" : scheme === "dark" ? "moon" : "sun.max"} font={16} />
                 {wide ? <Text font={typography.body} lineLimit={1}>{appearance === "system" ? "跟随系统" : scheme === "dark" ? "夜间" : "白天"}</Text> : null}
               </HStack>}>
               <Button title={`${appearance === "system" ? "✓ " : ""}跟随系统`} systemImage="circle.lefthalf.filled" action={() => changeAppearance("system")} />
               <Button title={`${appearance === "light" ? "✓ " : ""}白天`} systemImage="sun.max" action={() => changeAppearance("light")} />
               <Button title={`${appearance === "dark" ? "✓ " : ""}夜间`} systemImage="moon" action={() => changeAppearance("dark")} />
             </Menu>
             <Rectangle fill={theme.textSecondary} opacity={0.5} frame={{ width: 1, height: 18 }} accessibilityHidden />
             <Button action={close} buttonStyle="plain" accessibilityLabel="关闭工作台"><Image systemName="xmark" font={14} foregroundStyle={theme.iconSecondary} frame={{ width: 44, height: 44 }} contentShape="rect" /></Button>
           </HStack>
         </HStack><StartupLandmark name="header"><PaperRule crease /></StartupLandmark>
       </VStack>
}
