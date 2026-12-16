import { bounded, closeQuietly } from "../lifecycle"

export type Dictionary = { [key: string]: DeviceServices.PlistValue }
export const dictionary = (value: DeviceServices.PlistValue | null): Dictionary => {
  if (!value || typeof value !== "object" || Array.isArray(value) || value instanceof Uint8Array || value instanceof Date) throw new Error("设备镜像响应格式无效")
  return value
}
export const imageQuery = async (session: DeviceServices.RSDSession, command: Dictionary, stop: () => boolean): Promise<Dictionary> => {
  const service = await bounded(session.openService({ serviceName: "com.apple.mobile.mobile_image_mounter.shim.remote", timeout: 10000 }), stop, closeQuietly)
  try {
    await bounded(service.connection.writePlist(command), stop)
    return dictionary(await bounded(service.connection.readPlist({ timeout: 10000 }), stop))
  } finally { await closeQuietly(service) }
}
