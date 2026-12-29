export type DirectPath = {
  kind: "direct"
  host: string
  loopbackInterface: string
  directAlternates?: string[]
}

export type WirelessPath = {
  kind: "wireless"
  host: string
  alternateHosts?: string[]
}

export type ConnectionPath = DirectPath | WirelessPath
