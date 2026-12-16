// 最新值 & 近 7 天基线
export type LatestAndBaseline = {
  latest: number | null
  baseline7d: number | null
}

export async function fetchLatestHRV(): Promise<number | null> {
  const unitMs = HealthUnit.secondUnit(HealthMetricPrefix.milli)
  const list = await Health.queryQuantitySamples("heartRateVariabilitySDNN", {
    limit: 1,
    sortDescriptors: [{ key: "startDate", order: "reverse" }],
  })
  if (list.length === 0) return null
  try {
    return list[0].quantityValue(unitMs)
  } catch {
    return null
  }
}

export async function fetchLatestHeartRate(): Promise<number | null> {
  // 等价 bpm：count/minute
  const bpm = HealthUnit.count().divided(HealthUnit.minute())
  const list = await Health.queryQuantitySamples("heartRate", {
    limit: 1,
    sortDescriptors: [{ key: "startDate", order: "reverse" }],
  })
  if (list.length === 0) return null
  try {
    return list[0].quantityValue(bpm)
  } catch {
    return null
  }
}

/**
 * 近 7 天 HRV（毫秒）基线：用每日离散平均求均值
 */
export async function fetchHRVBaseline7d(): Promise<number | null> {
  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const unitMs = HealthUnit.secondUnit(HealthMetricPrefix.milli)

  const coll = await Health.queryStatisticsCollection("heartRateVariabilitySDNN", {
    startDate: sevenDaysAgo,
    endDate: now,
    anchorDate: new Date(),
    intervalComponents: new DateComponents({ day: 1 }),
    statisticsOptions: ["discreteAverage"],
  })

  const stats = coll.statistics()
  if (!stats || stats.length === 0) return null

  const values = stats
    .map(s => s.averageQuantity(unitMs))
    .filter((v): v is number => typeof v === "number" && !isNaN(v))

  if (values.length === 0) return null
  const sum = values.reduce((a, b) => a + b, 0)
  return sum / values.length
}

/**
 * 近 7 天心率（bpm）基线：用每日离散平均求均值
 */
export async function fetchHeartRateBaseline7d(): Promise<number | null> {
  const now = new Date()
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const bpm = HealthUnit.count().divided(HealthUnit.minute())

  const coll = await Health.queryStatisticsCollection("heartRate", {
    startDate: sevenDaysAgo,
    endDate: now,
    anchorDate: new Date(),
    intervalComponents: new DateComponents({ day: 1 }),
    statisticsOptions: ["discreteAverage"],
  })

  const stats = coll.statistics()
  if (!stats || stats.length === 0) return null

  const values = stats
    .map(s => s.averageQuantity(bpm))
    .filter((v): v is number => typeof v === "number" && !isNaN(v))

  if (values.length === 0) return null
  const sum = values.reduce((a, b) => a + b, 0)
  return sum / values.length
}

/** 同时获取：最新 + 基线 */
export async function fetchLatestAndBaselines(): Promise<{
  hrv: LatestAndBaseline
  hr: LatestAndBaseline
}> {
  const [latestHRV, latestHR, baseHRV, baseHR] = await Promise.all([
    fetchLatestHRV(),
    fetchLatestHeartRate(),
    fetchHRVBaseline7d(),
    fetchHeartRateBaseline7d(),
  ])

  return {
    hrv: { latest: latestHRV, baseline7d: baseHRV },
    hr: { latest: latestHR, baseline7d: baseHR },
  }
}
