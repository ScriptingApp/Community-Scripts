const safeCode = /^(?:(?:RSD|AFC|ERR|CDTUNNEL|TUNNEL|BRIDGE|XPC)_[A-Z0-9_]{1,48}|SCRIPT_API_ACCESS_DENIED|E(?:ACCES|PERM|NOENT|IO|NOTDIR|ADDRINUSE|ADDRNOTAVAIL|CONNABORTED|CONNREFUSED|CONNRESET|HOSTUNREACH|NETDOWN|NETUNREACH|PIPE|TIMEDOUT))$/
const safeErrorName = /^(?:(?:Abort|Syntax|Type|Range|Reference|Timeout|IncompleteRead|ConnectionRefused|ConnectionReset|Connection|BrokenPipe|JSONDecode|Value|Key|Import|ModuleNotFound|FileNotFound|Permission|Indentation|Runtime|OS)Error)$/

export const diagnosticCode = (error: unknown) => {
  const failure = error as { code?: unknown; message?: unknown; name?: unknown }
  const marker = [failure?.code, failure?.message, error].find(
    (value): value is string => typeof value === "string" && safeCode.test(value),
  )
  if (marker !== undefined) return marker
  if (typeof failure?.code === "number" && Number.isSafeInteger(failure.code)) return failure.code
  return [failure?.name, error].find((value): value is string => typeof value === "string" && safeErrorName.test(value)) ?? "unknown"
}

type DiagnosticContext = {
  attempts?: number
  source?: "cache" | "bonjour" | "scan"
  errno?: number
  directCandidate?: number
  exitCode?: number
}

export class ConnectionDiagnostic {
  readonly reason: ReturnType<typeof diagnosticCode>

  constructor(readonly phase: string, error: unknown, readonly context: DiagnosticContext = {}) {
    this.reason = diagnosticCode(error)
  }
}

export const connectionFailureDetails = (error: unknown, phase: string, startedAt?: number, attempts?: number) => {
  const cause = (error as { cause?: unknown })?.cause
  const detail = cause instanceof ConnectionDiagnostic ? cause : undefined
  const count = detail?.context.attempts ?? attempts
  return {
    phase: detail?.phase ?? phase,
    code: diagnosticCode(error),
    ...(detail && { reason: detail.reason, ...detail.context }),
    ...(count !== undefined && { attempts: count }),
    ...(startedAt !== undefined && { elapsedMs: Math.max(0, Date.now() - startedAt) }),
  }
}
