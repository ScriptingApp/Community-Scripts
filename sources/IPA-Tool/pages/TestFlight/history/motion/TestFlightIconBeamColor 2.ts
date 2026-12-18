export const testFlightSweepColors = { dark: "#E5EEFF", light: "#FFFFFF" } as const

export const makeTestFlightIconBeamColors = (dark: boolean) => {
  const color = testFlightSweepColors[dark ? "dark" : "light"]
  const rgb = [1, 3, 5].map(offset => parseInt(color.slice(offset, offset + 2), 16)).join(",")
  const withOpacity = (opacity: number) => `rgba(${rgb},${opacity})`
  return {
    core: withOpacity(0.48),
    trail: withOpacity(0.16),
    flare: withOpacity(0.66),
    head: withOpacity(0.96),
    bloom: withOpacity(0.4),
    glint: withOpacity(0.54),
  }
}
