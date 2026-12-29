import type { TimelineCanvasProps } from "scripting"
import type { makeTestFlightIconBeamColors } from "./TestFlightIconBeamColor"

export const testFlightIconOrbitDuration = 2.3
const lap = Math.PI * 2
const clear = "rgba(0,0,0,0)"

const rimPoint = (angle: number, half: number, radius: number) => {
  const horizontal = Math.cos(angle)
  const vertical = Math.sin(angle)
  const absX = Math.abs(horizontal)
  const absY = Math.abs(vertical)
  const flatDistance = half / Math.max(absX, absY)
  const center = half - radius
  if (flatDistance * Math.min(absX, absY) <= center) {
    return {
      x: horizontal * flatDistance, y: vertical * flatDistance,
      normal: absX > absY ? horizontal > 0 ? 0 : Math.PI : Math.sign(vertical) * Math.PI / 2,
    }
  }
  const projection = center * (absX + absY)
  const distance = projection + Math.sqrt(Math.max(0, projection ** 2 - 2 * center ** 2 + radius ** 2))
  const x = horizontal * distance
  const y = vertical * distance
  return { x, y, normal: Math.atan2(y - Math.sign(y) * center, x - Math.sign(x) * center) }
}

const drawRimLight = (
  context: Parameters<TimelineCanvasProps["draw"]>[0],
  centerX: number, centerY: number, point: ReturnType<typeof rimPoint>,
  reach: number, spread: number, inner: string, outer: string, alpha: number,
) => {
  context.save()
  context.translate(centerX + point.x, centerY + point.y)
  context.rotate(point.normal + Math.PI / 2)
  context.scale(1, spread)
  const lens = context.createRadialGradient(0, 0, 0, 0, 0, reach)
  lens.addColorStop(0, inner)
  lens.addColorStop(0.3, inner)
  lens.addColorStop(0.55, outer)
  lens.addColorStop(1, clear)
  context.globalAlpha = alpha
  context.fillStyle = lens
  context.fillRect(-reach, -reach, reach * 2, reach * 2)
  context.restore()
}

export const makeTestFlightIconBeamDraw = (size: number, radius: number, {
  core, trail, flare, head, bloom, glint,
}: ReturnType<typeof makeTestFlightIconBeamColors>): TimelineCanvasProps["draw"] =>
  (context, { width, height }, time) => {
    const angle = (time / testFlightIconOrbitDuration % 1 - 1 / 12) * lap
    const centerX = width / 2
    const centerY = height / 2
    const stream = context.createConicGradient(angle, centerX, centerY)
    stream.addColorStop(0, clear)
    stream.addColorStop(0.62, clear)
    stream.addColorStop(0.72, trail)
    stream.addColorStop(0.80, core)
    stream.addColorStop(0.88, flare)
    stream.addColorStop(0.935, bloom)
    stream.addColorStop(0.976, clear)
    stream.addColorStop(1, clear)
    context.fillStyle = stream
    context.fillRect(0, 0, width, height)

    const reflection = rimPoint(angle - lap * 0.28, size / 2 - 0.65, radius)
    drawRimLight(context, centerX, centerY, reflection, size * 0.15, 0.3, glint, trail, 0.76)

    const hotSpot = rimPoint(angle - lap * 0.054, size / 2, radius)
    drawRimLight(context, centerX, centerY, hotSpot, size * 0.19, 0.55, head, bloom, 1)
  }
