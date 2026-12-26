import type { ConnectionPath } from "./transport/paths/types"

type PathKind = ConnectionPath["kind"]

export const pairingPaths = {
  classic: "direct",
  remote: "wireless",
} as const satisfies Record<string, PathKind>
export type PairingKind = keyof typeof pairingPaths

export const installationProxyService = "com.apple.mobile.installation_proxy.shim.remote"
export const installCoordinationService = "com.apple.remote.installcoordination_proxy"
export const homeInstallService = "com.apple.syslog_relay.shim.remote"

type ServiceRoute = { backend: "classic" | "rsd"; service: `com.apple.${string}` }

const sharedRoutes = {
  installationProxy: { backend: "rsd", service: installationProxyService },
  installCoordination: { backend: "rsd", service: installCoordinationService },
  homeInstall: { backend: "rsd", service: homeInstallService },
} as const

export const serviceRoutesByPath = {
  direct: { ...sharedRoutes, afc: { backend: "classic", service: "com.apple.afc" } },
  wireless: { ...sharedRoutes, afc: { backend: "rsd", service: "com.apple.afc.shim.remote" } },
} as const satisfies Record<PathKind, Record<keyof typeof sharedRoutes | "afc", ServiceRoute>>

type PathRoutes = (typeof serviceRoutesByPath)[PathKind]
export type AfcService = PathRoutes["afc"]["service"]
export type RsdService = Extract<PathRoutes[keyof PathRoutes], { backend: "rsd" }>["service"]

export const rsdServicesForPath = (path: PathKind): RsdService[] =>
  Object.values(serviceRoutesByPath[path]).flatMap(({ backend, service }) => backend === "rsd" ? [service] : [])
