import { ProgressView } from "scripting"
import { ACCENT } from "../../class/theme"

/**
 * Shared full-screen centered loading indicator, symmetric with ErrorView.
 * Pass navigationTitle when the loading state replaces a titled page so the
 * nav bar title doesn't flicker in/out.
 */
export function LoadingView({
  navigationTitle,
}: {
  navigationTitle?: string
}) {
  return (
    <ProgressView
      tint={ACCENT}
      frame={{ maxWidth: "infinity", maxHeight: "infinity" }}
      navigationTitle={navigationTitle}
    />
  )
}
