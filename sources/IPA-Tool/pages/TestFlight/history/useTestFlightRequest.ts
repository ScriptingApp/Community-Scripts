import { useEffect, useRef, useState } from "scripting"
import { getTestFlightBuild, listTestFlightBuilds, listTestFlightVersions, type TestFlightApp, type TestFlightBuild } from "../../../services/api/testFlight"
import { displayError } from "../../../localization/feedback"

export type TestFlightRequestState<Result> =
  | { status: "loading" }
  | { status: "failed"; message: string }
  | { status: "ready"; result: Result }

type ReadyResult<Result> = Extract<TestFlightRequestState<Result>, { status: "ready" }>
type LoadedResult<Result> = { state?: ReadyResult<Result>; pending?: Promise<ReadyResult<Result>> }

const loadResult = <Result,>(load: () => Promise<Result>, loaded: LoadedResult<Result>) =>
  loaded.pending ??= load().then((result): ReadyResult<Result> => {
    loaded.state = { status: "ready", result }
    return loaded.state
  }).finally(() => { loaded.pending = undefined })

const useTestFlightRequest = <Result,>(
  load: () => Promise<Result>,
  loaded: LoadedResult<Result>,
  preload?: () => Promise<ReadyResult<Result>>,
) => {
  const [state, setState] = useState<TestFlightRequestState<Result>>(() => loaded.state ?? { status: "loading" })
  const started = useRef(state.status === "ready")
  const pending = useRef(false)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const request = async (initial = false) => {
    if (pending.current) return
    pending.current = true
    started.current = true
    try {
      const ready = await (initial && preload ? preload() : loadResult(load, loaded))
      if (mounted.current) setState(ready)
    } catch (error) {
      if (mounted.current) setState({ status: "failed", message: displayError(error, "无法加载 TestFlight，请重试") })
    } finally {
      pending.current = false
    }
  }

  const reload = () => {
    if (pending.current) return
    setState({ status: "loading" })
    return request()
  }

  const start = () => {
    if (!started.current) void request(true)
  }

  return { state, start, reload }
}

type AppHistory = {
  versions: LoadedResult<string[]>
  builds: Map<string, LoadedResult<TestFlightBuild[]>>
  details: Map<string, LoadedResult<TestFlightBuild | undefined>>
}
const history = new WeakMap<TestFlightApp, Map<string, AppHistory>>()

/** 仅手动刷新时丢弃页面结果；旧 pending 仍只持有已失效的条目。 */
export const clearTestFlightHistory = (account: string, apps?: TestFlightApp[]) => {
  for (const app of apps ?? []) history.get(app)?.delete(account)
}

const historyFor = (account: string, app: TestFlightApp) => {
  const owners = history.get(app) ?? new Map<string, AppHistory>()
  history.set(app, owners)
  const entry = owners.get(account) ?? { versions: {}, builds: new Map(), details: new Map() }
  owners.set(account, entry)
  return entry
}

export const useTestFlightVersionsRequest = (account: string, app: TestFlightApp) =>
  useTestFlightRequest(() => listTestFlightVersions(account, app), historyFor(account, app).versions)

export const useTestFlightBuildsRequest = (account: string, app: TestFlightApp, version: string) => {
  const { builds } = historyFor(account, app)
  const loaded = builds.get(version) ?? {}
  builds.set(version, loaded)
  return useTestFlightRequest(() => listTestFlightBuilds(account, app, version), loaded)
}

const buildDetailsFor = (account: string, app: TestFlightApp, buildId: string) => {
  const { details } = historyFor(account, app)
  const loaded = details.get(buildId) ?? {}
  details.set(buildId, loaded)
  return loaded
}

export const createTestFlightBuildPreload = (account: string, app: TestFlightApp, build: TestFlightBuild) => {
  const loaded = buildDetailsFor(account, app, build.id)
  let initial: Promise<ReadyResult<TestFlightBuild | undefined>> | undefined
  return () => initial ??= loaded.state ? Promise.resolve(loaded.state) : loadResult(() => getTestFlightBuild(account, app, build), loaded)
}

export const useTestFlightBuildRequest = (
  account: string, app: TestFlightApp, build: TestFlightBuild, preload?: ReturnType<typeof createTestFlightBuildPreload>,
) => useTestFlightRequest(() => getTestFlightBuild(account, app, build), buildDetailsFor(account, app, build.id), preload)
