import { isTestFlightEnvironment, testFlightDeviceEnvironments, testFlightEnvironmentIds, type TestFlightEnvironment } from "../types/TestFlightEnvironment"

export type TestFlightPackageIdentity = {
  id?: string
  externalVersionId?: string
  buildNumber?: string
  tfEnvironment?: readonly TestFlightEnvironment[]
}

export const taskTestFlightEnvironment = (value: unknown): TestFlightEnvironment | undefined =>
  Array.isArray(value) && value.length === 1 && isTestFlightEnvironment(value[0]) ? value[0] : undefined

export const isDefaultTestFlightTask = (task: TestFlightPackageIdentity) =>
  taskTestFlightEnvironment(task.tfEnvironment) === "default"

export const testFlightFingerprint = ({ id, externalVersionId, buildNumber, tfEnvironment }: TestFlightPackageIdentity) =>
  id && externalVersionId && buildNumber && tfEnvironment
    ? `tf:${JSON.stringify([id, externalVersionId, buildNumber, testFlightEnvironmentIds.filter(device => tfEnvironment.includes(device))])}`
    : undefined

export const taskTestFlightFingerprint = (task: TestFlightPackageIdentity) =>
  taskTestFlightEnvironment(task.tfEnvironment) && testFlightFingerprint(task)

const modelEnvironment = (model: unknown) => {
  if (typeof model !== "string") return undefined
  if (/^(iPhone|iPod)\d/.test(model)) return "iphone"
  if (/^iPad\d/.test(model)) return "ipad"
  if (/^(Mac|iMac)\w*\d/.test(model)) return "mac"
  return undefined
}

export const testFlightPackageEnvironments = (info: {
  UISupportedDevices?: unknown
  CFBundleSupportedPlatforms?: unknown
}): TestFlightEnvironment[] => {
  if (Array.isArray(info.UISupportedDevices) && info.UISupportedDevices.length) {
    const devices = info.UISupportedDevices.map(modelEnvironment)
    return testFlightDeviceEnvironments.filter(device => devices.includes(device))
  }
  if (Array.isArray(info.CFBundleSupportedPlatforms) && info.CFBundleSupportedPlatforms.includes("MacOSX")) return ["mac"]
  return info.UISupportedDevices == null || Array.isArray(info.UISupportedDevices) ? ["default"] : []
}
