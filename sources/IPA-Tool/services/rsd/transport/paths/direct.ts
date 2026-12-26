import { isIP } from "node:net"
import type { DirectPath } from "./types"

export const directCandidatePath = ([primary, ...alternates]: DirectPath[]): DirectPath =>
  alternates.length ? { ...primary, directAlternates: alternates.map(({ host }) => host) } : primary

export const selectedDirectPath = ({ directAlternates, ...path }: DirectPath, candidate = 0): DirectPath => ({
  ...path, host: directAlternates?.[candidate - 1] ?? path.host,
})

const usableIPv4 = (address: string) => isIP(address) === 4 && address !== "0.0.0.0" &&
  !address.startsWith("127.") && !address.startsWith("169.254.")

const directInterfaceNames = ["en0", "en2", "bridge100"] as const

export const directPaths = (): DirectPath[] => {
  const interfaces = Device.networkInterfaces()
  const loopbackInterface = Object.entries(interfaces).find(([, addresses]) => addresses.some(item =>
    item.isInternal && item.family === "IPv4" && item.address.startsWith("127.")))?.[0]
  if (!loopbackInterface) return []
  return [...new Set(directInterfaceNames.flatMap(name => (interfaces[name] ?? [])
    .filter(item => !item.isInternal && item.family === "IPv4" && usableIPv4(item.address)).map(item => item.address)))]
    .slice(0, 32).map(host => ({ kind: "direct", host, loopbackInterface }))
}
