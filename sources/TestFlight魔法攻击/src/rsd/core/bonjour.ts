import { utf8, fromUtf8, toBase64, fromBase64 } from "./bytes"
import { equalBytes } from "./srp"
const MASK: bigint = (1n << 64n) - 1n
const rotate = (n: bigint, shift: bigint): bigint => { return ((n << shift) | (n >> (64n - shift))) & MASK; }
const le = (bytes: Uint8Array): bigint => { let n: bigint = 0n; for (let i: number = bytes.length - 1; i >= 0; i--)
  n = n * 256n + BigInt(bytes[i]); return n; }
/** Apple 广播的 6 字节反序 SipHash-2-4 身份标签。 */
export const authTag = (altIRK: Uint8Array, identifier: string): Uint8Array => {
  if (altIRK.length !== 16 || utf8(identifier).length > 255)
    throw new Error("Invalid Bonjour identity")
  const k0: bigint = le(altIRK.subarray(0, 8)), k1: bigint = le(altIRK.subarray(8))
  let v0: bigint = 0x736f6d6570736575n ^ k0, v1: bigint = 0x646f72616e646f6dn ^ k1
  let v2: bigint = 0x6c7967656e657261n ^ k0, v3: bigint = 0x7465646279746573n ^ k1
  const round = (): void => {
    v0 = (v0 + v1) & MASK
    v1 = rotate(v1, 13n) ^ v0
    v0 = rotate(v0, 32n)
    v2 = (v2 + v3) & MASK
    v3 = rotate(v3, 16n) ^ v2
    v0 = (v0 + v3) & MASK
    v3 = rotate(v3, 21n) ^ v0
    v2 = (v2 + v1) & MASK
    v1 = rotate(v1, 17n) ^ v2
    v2 = rotate(v2, 32n)
  }
  const data: Uint8Array<ArrayBufferLike> = utf8(identifier)
  let offset: number = 0
  for (; offset + 8 <= data.length; offset += 8) {
    const m: bigint = le(data.subarray(offset, offset + 8))
    v3 ^= m
    round()
    round()
    v0 ^= m
  }
  const last: bigint = (BigInt(data.length) << 56n) | le(data.subarray(offset))
  v3 ^= last
  round()
  round()
  v0 ^= last
  v2 ^= 255n
  round()
  round()
  round()
  round()
  const result: bigint = v0 ^ v1 ^ v2 ^ v3
  return Uint8Array.from([5, 4, 3, 2, 1, 0].map((index: number): number => Number((result >> BigInt(index * 8)) & 255n)))
}
export const pairingTXT = (identifier: string, hostAltIRK: Uint8Array): Record<string, string> => {
  return { name: "Scripting WLOC", identifier, authTag: toBase64(authTag(hostAltIRK, identifier)), model: "Mac17,7", flags: "1", ver: "26", minVer: "17" }
}
/** 公告里的配对服务：端口，以及设备自己说得通的那几个地址。 */
export interface PairingAdvertisement {
  port: number;
  /** 数值化的 IPv4/IPv6，已去掉带 scope 的链路本地地址。 */
  addresses: string[];
}
const peerAddresses = (service: BonjourResolvedService): string[] => {
  const result: string[] = []
  for (const entry of service.addresses ?? []) {
    const ip: any = entry?.address
    if (ip && !ip.includes("%") && !result.includes(ip))
      result.push(ip)
  }
  return result
}
/** 仅返回 TXT 身份可通过此设备 IRK 验证的端点。 */
export const discoverPairingService = (altIRK: Uint8Array, timeout: number = 5000): Promise<PairingAdvertisement | null> => {
  if (altIRK.length !== 16 || typeof Bonjour === "undefined")
    return Promise.resolve(null)
  return new Promise((resolve: (value: PairingAdvertisement | null | PromiseLike<PairingAdvertisement | null>) => void): void => {
    let ended: boolean = false, browser: BonjourBrowser | undefined
    const active: Set<string> = new Set<string>()
    const timer: number = setTimeout((): void => finish(null), timeout)
    const finish = (found: PairingAdvertisement | null): void => { if (ended)
      return; ended = true; clearTimeout(timer); browser?.stop(); resolve(found); }
    try {
      browser = Bonjour.browse({ type: "_remotepairing._tcp", includePeerToPeer: true,
        onError: (): void => finish(null),
        onFound: (service: any): void => {
          if (ended || active.has(service.name) || active.size >= 16)
            return
          active.add(service.name)
          void Bonjour.resolve(service, { timeout: Math.min(3000, timeout), includePeerToPeer: true }).then((result: any): void => {
            if (ended)
              return
            const identifier: string = fromUtf8(result.txtRecord.identifier ?? utf8(service.name))
            const tagText: any = result.txtRecord.authTag
            if (tagText && equalBytes(fromBase64(fromUtf8(tagText)), authTag(altIRK, identifier))) {
              finish({ port: result.port, addresses: peerAddresses(result) })
            }
          }).catch((): any => undefined)
        },
      })
    }
    catch {
      finish(null)
    }
  })
}
