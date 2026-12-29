export const testFlightDeviceEnvironments = ["iphone", "ipad", "mac"] as const
export const testFlightEnvironmentIds = ["default", ...testFlightDeviceEnvironments] as const
export type TestFlightEnvironment = typeof testFlightEnvironmentIds[number]
export const defaultTestFlightEnvironment: TestFlightEnvironment = "iphone"
export const isTestFlightEnvironment = (value: unknown): value is TestFlightEnvironment =>
  testFlightEnvironmentIds.some(environment => environment === value)
