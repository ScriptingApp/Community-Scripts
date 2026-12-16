import type { LinearGradient } from "scripting"

const sweepStops = [
  { location: 0, alpha: 0 },
  { location: 0.29, alpha: 0.24 },
  { location: 0.45, alpha: 0.63 },
  { location: 0.54, alpha: 1 },
  { location: 0.68, alpha: 0.27 },
  { location: 1, alpha: 0 },
]

export const makeSweepGradient = ([red, green, blue]: [number, number, number], peakOpacity: number): LinearGradient => ({
  stops: sweepStops.map(({ location, alpha }) => ({
    location,
    color: `rgba(${red},${green},${blue},${alpha * peakOpacity})`,
  })),
  startPoint: "leading",
  endPoint: "trailing",
})
