import type { SapSignerSessionOptions } from "./index"
import kbsyncCache from "./kbsyncCache"
import { getAuthRuntime } from "./runtime"
import { tr } from "../localization"

let queue: Promise<unknown> = Promise.resolve()

const generateOnce = async (guid: string, dsid: string, useCache: boolean) => {
  const cached = useCache ? kbsyncCache.get(guid, dsid) : null
  if (cached !== null) return cached
  const runtime = await getAuthRuntime()
  const result = await runtime.call<string>("kbsync", [dsid, guid])
  if (!result) throw new Error(tr("下载初始化返回的 kbsync 为空"))
  if (useCache) kbsyncCache.set(guid, dsid, result)
  return result
}

export const generateKBSync = async (
  guid: string,
  dsid: string,
  options: SapSignerSessionOptions = {},
): Promise<string> => {
  if (typeof guid !== "string" || typeof dsid !== "string")
    throw new TypeError(tr("GUID 和 DSID 必须为字符串"))
  const normalizedGuid = guid.trim().replace(/:/g, "").toUpperCase()
  const decimalDSID = dsid.trim()
  if (!/^[0-9A-F]{12}$/.test(normalizedGuid))
    throw new TypeError(tr("GUID 必须为 6 字节十六进制设备标识"))
  if (!/^[0-9]{1,20}$/.test(decimalDSID))
    throw new TypeError(tr("DSID 必须为非零 uint64 十进制字符串"))
  const numericDSID = BigInt(decimalDSID)
  if (numericDSID === 0n || numericDSID > 0xffffffffffffffffn)
    throw new TypeError(tr("DSID 必须为非零 uint64 十进制字符串"))
  const useCache = options.useCache === true
  const result = queue.then(() => generateOnce(normalizedGuid, String(numericDSID), useCache))
  queue = result.catch(() => undefined)
  return result
}
