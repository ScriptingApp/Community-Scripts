import {
  JSON_KEY_AREA_CODE,
  JSON_KEY_ELE_CUST_ID,
  JSON_KEY_METERING_POINT_ID,
  JSON_KEY_METERING_POINT_NUMBER,
  JSON_KEY_YEAR_MONTH,
} from "../constants"
import { getAuthToken, patchSettings, readSettings, readWidgetCache, saveWidgetCache } from "../storage"
import type { CSGAccount, LadderInfo, MonthDayRecord, StoredSettings, WidgetData } from "../types"
import { requestJSON } from "../api/http"
import { getCustomerNumber } from "../api/auth"

const FAST_API_TIMEOUT_MS = 8000
const SLOW_API_TIMEOUT_MS = 8000

export async function syncLinkedAccounts() {
  const settings = readSettings()
  const authToken = getAuthToken()
  if (!authToken) {
    throw new Error("请先扫码登录。")
  }

  console.log("[CSG] syncLinkedAccounts:start")

  const customerNumber = settings.customerNumber ?? await getCustomerNumber(authToken)
  console.log("[CSG] syncLinkedAccounts:customerNumber", customerNumber)
  const rawAccounts = await requestJSON<any[]>("eleCustNumber/queryBindEleUsers", {}, {
    authToken,
    customerNumber,
  })
  console.log("[CSG] syncLinkedAccounts:rawAccounts", rawAccounts.length)

  const linkedAccounts: CSGAccount[] = []

  for (const item of rawAccounts) {
    console.log("[CSG] syncLinkedAccounts:queryMeteringPoint", item.eleCustNumber)
    const meteringPoints = await requestJSON<any[]>("charge/queryMeteringPoint", {
      [JSON_KEY_AREA_CODE]: item.areaCode,
      eleCustNumberList: [
        {
          [JSON_KEY_ELE_CUST_ID]: item.bindingId,
          [JSON_KEY_AREA_CODE]: item.areaCode,
        },
      ],
    }, {
      authToken,
      customerNumber,
    })

    const firstPoint = meteringPoints[0]
    if (!firstPoint) {
      continue
    }

    linkedAccounts.push({
      accountNumber: item.eleCustNumber,
      areaCode: item.areaCode,
      eleCustomerId: item.bindingId,
      meteringPointId: firstPoint[JSON_KEY_METERING_POINT_ID],
      meteringPointNumber: firstPoint[JSON_KEY_METERING_POINT_NUMBER],
      address: item.eleAddress,
      userName: item.userName,
    })
  }

  const selectedFromPayment = linkedAccounts.find(
    (account) => account.accountNumber === settings.paymentNumber.trim(),
  ) ?? settings.selectedAccount ?? null

  patchSettings({
    linkedAccounts,
    selectedAccount: selectedFromPayment,
    customerNumber,
    lastSyncAt: new Date().toISOString(),
  })

  console.log("[CSG] syncLinkedAccounts:done", linkedAccounts.length)

  return linkedAccounts
}

export async function fetchWidgetData(settings: StoredSettings): Promise<WidgetData> {
  console.log("[CSG] fetchWidgetData:start")
  const authToken = getAuthToken()
  if (!authToken) {
    throw new Error("未登录，请先在脚本中完成扫码登录。")
  }
  console.log("[CSG] fetchWidgetData:hasAuthToken", true)

  const account = resolveSelectedAccount(settings)
  if (!account) {
    throw new Error("未配置有效的缴费号。")
  }
  console.log("[CSG] fetchWidgetData:account", account.accountNumber, account.areaCode)

  const customerNumber = settings.customerNumber ?? await getCustomerNumber(authToken)
  console.log("[CSG] fetchWidgetData:customerNumber", customerNumber)
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const yearMonth = `${year}${month.toString().padStart(2, "0")}`
  const cached = readWidgetCache()
  if (cached) {
    console.log("[CSG] fetchWidgetData:cacheFound", cached.refreshedAt)
  }
  const cacheDecision = evaluateCachePolicy(cached, now, account.accountNumber)
  console.log("[CSG] fetchWidgetData:cacheDecision", cacheDecision)
  if (cacheDecision.useCache && cached && cached.account.accountNumber === account.accountNumber) {
    console.log("[CSG] fetchWidgetData:returnCached", cacheDecision.reason)
    return cached
  }

  const [surplusResult, monthUsageResult, yesterdayResult, monthChargeData] = await Promise.all([
    settleRequest("queryUserAccountNumberSurplus", withTimeout(requestJSON<any[]>("charge/queryUserAccountNumberSurplus", {
      [JSON_KEY_AREA_CODE]: account.areaCode,
      [JSON_KEY_ELE_CUST_ID]: account.eleCustomerId,
    }, {
      authToken,
      customerNumber,
      timeout: FAST_API_TIMEOUT_MS / 1000,
    }), FAST_API_TIMEOUT_MS, "queryUserAccountNumberSurplus")),
    settleRequest("queryDayElectricByMPoint", withTimeout(requestJSON<any>("charge/queryDayElectricByMPoint", {
      [JSON_KEY_AREA_CODE]: account.areaCode,
      [JSON_KEY_ELE_CUST_ID]: account.eleCustomerId,
      [JSON_KEY_YEAR_MONTH]: yearMonth,
      [JSON_KEY_METERING_POINT_ID]: account.meteringPointId,
    }, {
      authToken,
      customerNumber,
      timeout: FAST_API_TIMEOUT_MS / 1000,
    }), FAST_API_TIMEOUT_MS, "queryDayElectricByMPoint")),
    settleRequest("queryDayElectricByMPointYesterday", withTimeout(requestJSON<any>("charge/queryDayElectricByMPointYesterday", {
      [JSON_KEY_AREA_CODE]: account.areaCode,
      [JSON_KEY_ELE_CUST_ID]: account.eleCustomerId,
    }, {
      authToken,
      customerNumber,
      timeout: FAST_API_TIMEOUT_MS / 1000,
    }), FAST_API_TIMEOUT_MS, "queryDayElectricByMPointYesterday")),
    withTimeout(
      requestJSON<any>("charge/queryDayElectricChargeByMPoint", {
        [JSON_KEY_AREA_CODE]: account.areaCode,
        [JSON_KEY_ELE_CUST_ID]: account.eleCustomerId,
        [JSON_KEY_YEAR_MONTH]: yearMonth,
        [JSON_KEY_METERING_POINT_ID]: account.meteringPointId,
      }, {
        authToken,
        customerNumber,
        timeout: SLOW_API_TIMEOUT_MS / 1000,
      }),
      SLOW_API_TIMEOUT_MS,
      "queryDayElectricChargeByMPoint",
    ).catch((error) => {
      console.log("[CSG] fetchWidgetData:monthChargeData:failed", String((error as Error)?.message ?? error))
      return null
    }),
  ])
  const surplusList = surplusResult.ok ? surplusResult.data : null
  const monthUsageData = monthUsageResult.ok ? monthUsageResult.data : null
  const yesterday = yesterdayResult.ok ? yesterdayResult.data : null

  console.log("[CSG] fetchWidgetData:surplusLoaded", surplusList?.length ?? 0)
  console.log("[CSG] fetchWidgetData:monthUsageLoaded", Array.isArray(monthUsageData?.result) ? monthUsageData.result.length : 0)
  console.log("[CSG] fetchWidgetData:yesterdayLoaded", yesterday?.power ?? null)
  console.log("[CSG] fetchWidgetData:monthChargeLoaded", monthChargeData != null)

  if (!surplusList && !monthUsageData && !yesterday && !monthChargeData) {
    if (cached && cached.account.accountNumber === account.accountNumber) {
      console.log("[CSG] fetchWidgetData:fallbackAllCached")
      return {
        ...cached,
        refreshedAt: cached.refreshedAt,
      }
    }
    throw new Error("所有数据请求都失败，且没有可用缓存。")
  }

  const surplus = surplusList?.[0] ?? {}
  const latestDay = pickLatestDayRecord(monthChargeData?.result ?? monthUsageData?.result) ?? cached?.latestDay ?? null
  const ladder = hasLadderData(monthChargeData) ? mapLadder(monthChargeData) : (cached?.ladder ?? emptyLadder())
  const monthTotalCharge = toNumber(monthChargeData?.totalElectricity) ?? cached?.monthTotalCharge ?? null
  const monthTotalKwh = toNumber(monthChargeData?.totalPower) ?? toNumber(monthUsageData?.totalPower) ?? cached?.monthTotalKwh ?? null

  const result: WidgetData = {
    account,
    balance: toNumber(surplus.balance) ?? cached?.balance ?? 0,
    arrears: toNumber(surplus.arrears) ?? cached?.arrears ?? 0,
    monthTotalCharge,
    monthTotalKwh,
    ladder,
    latestDay,
    yesterdayKwh: toNumber(yesterday?.power) ?? cached?.yesterdayKwh ?? null,
    refreshedAt: new Date().toISOString(),
  }

  patchSettings({
    customerNumber,
    selectedAccount: account,
    paymentNumber: settings.paymentNumber || account.accountNumber,
    lastSyncAt: new Date().toISOString(),
  })

  console.log("[CSG] fetchWidgetData:done", JSON.stringify({
    balance: result.balance,
    arrears: result.arrears,
    monthTotalCharge,
    monthTotalKwh,
    latestDay: latestDay?.date ?? null,
  }))

  saveWidgetCache(result)
  console.log("[CSG] fetchWidgetData:cacheSaved", result.refreshedAt)

  return result
}

export function shouldSkipRemoteFetch(settings: StoredSettings) {
  const account = resolveSelectedAccount(settings)
  if (!account) {
    return {
      skip: false,
      reason: "no-selected-account",
    }
  }

  const decision = evaluateCachePolicy(readWidgetCache(), new Date(), account.accountNumber)
  return {
    skip: decision.useCache,
    reason: decision.reason,
  }
}

function resolveSelectedAccount(settings: StoredSettings) {
  const paymentNumber = settings.paymentNumber.trim()
  if (paymentNumber) {
    return settings.linkedAccounts.find((item) => item.accountNumber === paymentNumber)
      ?? (settings.selectedAccount?.accountNumber === paymentNumber ? settings.selectedAccount : null)
  }
  return settings.selectedAccount
}

function mapLadder(raw: any): LadderInfo {
  return {
    ladder: toNumber(raw?.ladderEle),
    remainingKwh: toNumber(raw?.ladderEleSurplus),
    tariff: toNumber(raw?.ladderEleTariff),
  }
}

function emptyLadder(): LadderInfo {
  return {
    ladder: null,
    remainingKwh: null,
    tariff: null,
  }
}

function pickLatestDayRecord(records: any[] | undefined): MonthDayRecord | null {
  if (!Array.isArray(records) || records.length === 0) {
    return null
  }

  for (let i = records.length - 1; i >= 0; i -= 1) {
    const item = records[i]
    const charge = toNumber(item?.charge)
    const kwh = toNumber(item?.power)
    if (charge != null || kwh != null) {
      return {
        date: String(item?.date ?? ""),
        charge: charge ?? 0,
        kwh: kwh ?? 0,
      }
    }
  }

  return null
}

function toNumber(value: unknown) {
  if (value == null || value === "") {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function evaluateCachePolicy(cached: WidgetData | null, now: Date, accountNumber: string) {
  if (!cached || cached.account.accountNumber !== accountNumber) {
    return {
      useCache: false,
      reason: "no-matching-cache",
    }
  }

  const hour = now.getHours()
  if (hour < 16) {
    return {
      useCache: true,
      reason: "before-refresh-window",
    }
  }

  const latestDayIsToday = isSameDayRecord(cached.latestDay?.date ?? null, now)
  if (latestDayIsToday) {
    return {
      useCache: true,
      reason: "already-has-today-data",
    }
  }

  return {
    useCache: false,
    reason: "need-refresh-after-16",
  }
}

function isSameDayRecord(dateText: string | null, now: Date) {
  if (!dateText) {
    return false
  }

  const normalized = dateText.slice(0, 10)
  const today = `${now.getFullYear()}-${`${now.getMonth() + 1}`.padStart(2, "0")}-${`${now.getDate()}`.padStart(2, "0")}`
  return normalized === today
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined

  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${label} 超时（>${timeoutMs}ms）`))
        }, timeoutMs)
      }),
    ])
  } finally {
    if (timer) {
      clearTimeout(timer)
    }
  }
}

async function settleRequest<T>(label: string, promise: Promise<T>) {
  try {
    const data = await promise
    console.log("[CSG] settleRequest:ok", label)
    return {
      ok: true as const,
      data,
    }
  } catch (error: any) {
    console.log("[CSG] settleRequest:failed", label, String(error?.message ?? error))
    return {
      ok: false as const,
      error,
    }
  }
}

function hasLadderData(raw: any) {
  if (!raw) {
    return false
  }
  return raw.ladderEle != null || raw.ladderEleSurplus != null || raw.ladderEleTariff != null
}
