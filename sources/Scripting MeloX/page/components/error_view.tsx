import { Button, Image, Text, VStack } from "scripting"
import { ACCENT } from "../../class/theme"

/**
 * Shared error + retry component used across all pages.
 */
export function ErrorView({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <VStack
      spacing={12}
      padding={24}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
    >
      <Image
        systemName="exclamationmark.triangle.fill"
        font={40}
        foregroundStyle={ACCENT}
        opacity={0.8}
      />
      <Text
        font="subheadline"
        foregroundStyle="secondaryLabel"
        multilineTextAlignment="center"
      >
        {message}
      </Text>
      <Button action={onRetry}>
        <Text foregroundStyle={ACCENT}>重试</Text>
      </Button>
    </VStack>
  )
}
