import { Rectangle, Image, ZStack, Path, Script } from "scripting"
import type { VirtualNode } from "scripting"
import { useTheme } from "../../theme"
export const PageBackground = (): VirtualNode => {
 const theme = useTheme()
 return <ZStack allowsHitTesting={false} accessibilityHidden>
   <Rectangle fill={theme.background} ignoresSafeArea={true} allowsHitTesting={false} />
   <Image filePath={Path.join(Script.directory, "assets/paper-grain.png")} resizable={{ resizingMode: "tile" }} opacity={0.025} clipped />
 </ZStack>
}
