type TraceFields = Record<string, string | number | boolean | undefined>

export const logPurchaseHistory = (event: string, fields: TraceFields) =>
  console.log(`[Purchase history] ${event} ${JSON.stringify(fields)}`)

export const logPurchaseFailure = (event: string, error: unknown, fields: TraceFields = {}) => {
  const detail = error && typeof error === "object" ? error as {
    status?: unknown; cause?: unknown; message?: unknown
  } : undefined
  const cause = detail?.cause
  const status = detail?.status ?? (cause && typeof cause === "object" && "status" in cause ? cause.status : undefined)
  const message = typeof detail?.message === "string" ? detail.message : ""
  const daapStatus = /^purchase history (?:login|update|items) returned DAAP status (\d{3})$/.exec(message)?.[1]
  logPurchaseHistory(event, {
    ...fields,
    httpStatus: typeof status === "number" && status >= 100 && status <= 599 ? status : undefined,
    daapStatus: daapStatus === undefined ? undefined : Number(daapStatus),
  })
}
