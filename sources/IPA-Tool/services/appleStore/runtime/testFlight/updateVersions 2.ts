import type { InstalledTestFlightApp } from "./installedApps"
import type { TestFlightBuild } from "../../types"

const compareVersion = (left: string, right: string) => {
  const numeric = /^\d+(?:\.\d+)*$/
  const leftVersion = left.trim()
  const rightVersion = right.trim()
  if (!numeric.test(leftVersion) || !numeric.test(rightVersion)) return
  const leftParts = leftVersion.split(".")
  const rightParts = rightVersion.split(".")
  for (let index = 0; index < Math.max(leftParts.length, rightParts.length); index++) {
    const first = BigInt(leftParts[index] ?? "0")
    const second = BigInt(rightParts[index] ?? "0")
    if (first !== second) return first > second ? 1 : -1
  }
  return 0
}

export const isNewerTestFlightBuild = (latest: TestFlightBuild, installed: Pick<InstalledTestFlightApp, "version" | "build">) => {
  const version = compareVersion(latest.version, installed.version)
  return version === 1 || (version === 0 && compareVersion(latest.number, installed.build) === 1)
}
