import type { Color } from "scripting"

type HDRColor = { color: Color; opacity: number; exposureAdjust: number; headroom: number }

export const compatibleHDRColor = ({ color, opacity, exposureAdjust, headroom }: HDRColor) => {
  const [major, minor, patch] = Device.appVersion?.split(".").map(Number) ?? []
  const supportsHDR = major > 3 || (major === 3 && (minor > 2 || (minor === 2 && patch >= 3)))
  return supportsHDR ? { color, opacity, exposureAdjust, headroom } : { color, opacity }
}
