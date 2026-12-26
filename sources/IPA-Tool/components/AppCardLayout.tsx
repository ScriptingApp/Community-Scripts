import { HStack, Image, NavigationLink, TapGesture, Rectangle, RoundedRectangle, Spacer, Text, VStack, type CommonViewProps, type DynamicShapeStyle, type VirtualNode, type VStackProps } from "scripting"
import { tr } from "../localization"

const defaultOutline = { light: "rgba(255,255,255,0.56)", dark: "rgba(255,255,255,0.26)" } as const
const historyLabelHeight = 28
export const appCardArtworkSize = 80

type CardIcon = { image: UIImage } | { imageUrl: string }

type Props = {
  name: string
  titleLineLimit?: number
  icon?: CardIcon | null
  artwork?: VirtualNode
  accentBackground?: CommonViewProps["background"]
  outline?: DynamicShapeStyle
  headerAccessory?: VirtualNode
  history?: VirtualNode
  rowLink?: ({ destination: VirtualNode; action?: never } | { action: () => void; destination?: never }) & {
    accessibilityLabel: string; accessibilityValue?: string
  }
  details: VirtualNode | null
  download?: VirtualNode
  placeholder?: boolean
  compact?: boolean
}

export function AppCardSurface({
  children, accentBackground, outline = defaultOutline, compact = false, contentPadding,
}: Pick<Props, "accentBackground" | "outline" | "compact"> & Pick<VStackProps, "children"> & {
  contentPadding?: CommonViewProps["padding"]
}) {
  return (
    <VStack
      alignment="leading"
      spacing={8}
      frame={compact ? undefined : { maxWidth: "infinity", alignment: "leading" }}
      padding={contentPadding ?? (compact ? { horizontal: 12, vertical: 8 } : true)}
      background={accentBackground}
      overlay={
        <RoundedRectangle
          cornerRadius={20}
          allowsHitTesting={false}
          accessibilityHidden
          stroke={{
            shapeStyle: outline,
            strokeStyle: { lineWidth: 0.5 },
          }}
        />
      }
    >
      {children}
    </VStack>
  )
}

export function AppCardHistoryLabel({ iconOnly = false }: { iconOnly?: boolean }) {
  return (
    <HStack
      spacing={4}
      frame={iconOnly ? { minWidth: 44, minHeight: 44 } : {
        minWidth: 44, minHeight: historyLabelHeight, maxHeight: historyLabelHeight, alignment: "leading",
      }}
      padding={iconOnly ? undefined : { leading: 4 }}
      contentShape="rect"
    >
      {!iconOnly ? <Text font="footnote" lineLimit={1} minScaleFactor={0.8}>{tr("历史")}</Text> : null}
      <Image systemName="chevron.right" imageScale="small" accessibilityHidden />
    </HStack>
  )
}

const renderCardIcon = (icon: Props["icon"], compact: boolean) => {
  const size = compact ? 48 : appCardArtworkSize
  const frame = { width: size, height: size }
  if (!icon) return <Rectangle fill="clear" frame={frame} accessibilityHidden />
  return (
    <Image {...icon} resizable frame={frame} accessibilityHidden
      clipShape={{ type: "rect", cornerRadius: compact ? 11 : 17, style: "continuous" }} />
  )
}

export default function AppCardLayout({
  name, titleLineLimit, icon, artwork, accentBackground, outline, headerAccessory, history, rowLink, details, download,
  placeholder = false, compact = false,
}: Props) {
  const title = (
    <Text font="body" fontWeight="semibold" truncationMode="tail" lineLimit={titleLineLimit ?? (compact ? 2 : 1)}>{name}</Text>
  )
  const appIcon = artwork ?? renderCardIcon(icon, compact)
  const summary = compact ? (
    <HStack spacing={10} frame={{ maxWidth: "infinity", minHeight: 44, alignment: "leading" }} contentShape="rect"
      simultaneousGesture={rowLink?.action ? TapGesture().onEnded(rowLink.action) : undefined}
      accessibilityElement={rowLink?.action ? "combine" : undefined}
      accessibilityAddTraits={rowLink?.action ? "isButton" : undefined}
      accessibilityLabel={rowLink?.action ? rowLink.accessibilityLabel : undefined}
      accessibilityValue={rowLink?.action ? rowLink.accessibilityValue : undefined}
      accessibilityAction={rowLink?.action}
    >
      {appIcon}
      <VStack alignment="leading" spacing={4}>
        {title}
        {details}
      </VStack>
    </HStack>
  ) : undefined

  return (
    <AppCardSurface compact={compact} accentBackground={accentBackground} outline={outline}>
      {compact ? (
        <HStack spacing={10}>
          {summary && rowLink?.destination ? <NavigationLink {...rowLink} buttonStyle="plain">{summary}</NavigationLink> : summary}
          {download}
          {history}
        </HStack>
      ) : (
        <>
          <HStack spacing={0} frame={{ height: historyLabelHeight }}>
            {title}
            <Spacer minLength={8} />
            {headerAccessory}
            {history}
          </HStack>
          <Rectangle
            fill={{ light: "systemGray3", dark: "systemGray2" }}
            frame={{ height: 0.8, maxWidth: "infinity" }}
            opacity={0.7}
          />
          <HStack spacing={16} frame={{ height: appCardArtworkSize }}>
            {appIcon}
            <VStack alignment="leading" spacing={4} redacted={placeholder ? "placeholder" : null}>
              {details}
            </VStack>
            <Spacer minLength={0} />
            {download}
          </HStack>
        </>
      )}
    </AppCardSurface>
  )
}
