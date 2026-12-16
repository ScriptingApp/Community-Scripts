import { HStack, Image, NavigationLink, TapGesture, Rectangle, RoundedRectangle, Spacer, Text, VStack, type CommonViewProps, type DynamicShapeStyle, type VirtualNode, type VStackProps } from "scripting"
import { tr } from "../localization"

const defaultOutline = { light: "rgba(255,255,255,0.56)", dark: "rgba(255,255,255,0.26)" } as const

type Props = {
  name: string
  titleLineLimit?: number
  icon?: { image: UIImage } | { imageUrl: string } | { systemName: string } | null
  accentBackground?: CommonViewProps["background"]
  outline?: DynamicShapeStyle
  headerAccessory?: VirtualNode
  history?: VirtualNode
  rowLink?: ({ destination: VirtualNode; action?: never } | { action: () => void; destination?: never }) & {
    accessibilityLabel: string; accessibilityValue?: string
  }
  details: VirtualNode | null
  download: VirtualNode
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
    <HStack spacing={4} frame={{ minWidth: 44, minHeight: iconOnly ? 44 : 28 }} contentShape="rect">
      {!iconOnly ? <Text font="footnote">{tr("历史")}</Text> : null}
      <Image systemName="chevron.right" imageScale="small" accessibilityHidden />
    </HStack>
  )
}

export default function AppCardLayout({
  name, titleLineLimit, icon, accentBackground, outline, headerAccessory, history, rowLink, details, download,
  placeholder = false, compact = false,
}: Props) {
  const iconSize = compact ? 48 : 80
  const iconFrame = { width: iconSize, height: iconSize }
  const title = (
    <Text font="body" fontWeight="semibold" truncationMode="tail" lineLimit={titleLineLimit ?? (compact ? 2 : 1)}>{name}</Text>
  )
  const appIcon = !icon ? <Rectangle fill="clear" frame={iconFrame} accessibilityHidden />
    : "systemName" in icon ? <Image {...icon} font="title2" foregroundStyle="secondaryLabel" frame={iconFrame} accessibilityHidden />
    : (
    <Image
      {...icon}
      resizable
      frame={iconFrame}
      clipShape={{ type: "rect", cornerRadius: compact ? 11 : 17, style: "continuous" }}
      accessibilityHidden
    />
  )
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
          <HStack spacing={8}>
            {title}
            <Spacer />
            {headerAccessory}
            {history}
          </HStack>
          <Rectangle
            fill={{ light: "systemGray3", dark: "systemGray2" }}
            frame={{ height: 0.8, maxWidth: "infinity" }}
            opacity={0.7}
          />
          <HStack spacing={16}>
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
