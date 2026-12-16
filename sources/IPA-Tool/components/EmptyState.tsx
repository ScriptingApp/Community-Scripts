import { Image, Text, VStack, type CommonViewProps } from "scripting"

type EmptyStateProps = {
  systemImage: string
  title: string
} & Pick<CommonViewProps, "frame" | "offset" | "transition">

export default function EmptyState({ systemImage, title, frame, offset, transition }: EmptyStateProps) {
  return (
    <VStack spacing={20} offset={offset} transition={transition}
      frame={frame ?? { maxWidth: "infinity", alignment: "center" }}>
      <Image systemName={systemImage} font={48} foregroundStyle="secondaryLabel" accessibilityHidden />
      <Text font="headline" fontWeight="semibold" foregroundStyle="secondaryLabel"
        lineLimit={1} minScaleFactor={0.8} multilineTextAlignment="center">{title}</Text>
    </VStack>
  )
}

export function SearchEmptyState({ title }: Pick<EmptyStateProps, "title">) {
  return (
    <EmptyState title={title} systemImage="magnifyingglass" transition={Transition.opacity()}
      frame={{ maxWidth: "infinity", maxHeight: "infinity", alignment: "center" }} />
  )
}
