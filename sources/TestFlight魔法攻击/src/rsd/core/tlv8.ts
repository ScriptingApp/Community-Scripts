// TLV8（HAP 配对数据编码）。
//
// 单项数据超过 255 字节时要拆成多条同类型项，接收方按顺序拼回去——
// pair-verify 的 EncryptedData 就可能超长。
import { concat } from "./bytes"
/** 取自 idevice 的 PairingDataComponentType。 */
export const TLV8Type: { readonly Method: 0; readonly Identifier: 1; readonly Salt: 2; readonly PublicKey: 3; readonly Proof: 4; readonly EncryptedData: 5; readonly State: 6; readonly ErrorResponse: 7; readonly RetryDelay: 8; readonly Certificate: 9; readonly Signature: 10; readonly Permissions: 11; readonly FragmentData: 12; readonly FragmentLast: 13; readonly SessionId: 14; readonly Ttl: 15; readonly ExtraData: 16; readonly Info: 17; readonly Acl: 18; readonly Flags: 19; readonly ValidationData: 20; readonly Signature2: 21; readonly Name: 22; } = {
  Method: 0x00,
  Identifier: 0x01,
  Salt: 0x02,
  PublicKey: 0x03,
  Proof: 0x04,
  EncryptedData: 0x05,
  State: 0x06,
  ErrorResponse: 0x07,
  RetryDelay: 0x08,
  Certificate: 0x09,
  Signature: 0x0a,
  Permissions: 0x0b,
  FragmentData: 0x0c,
  FragmentLast: 0x0d,
  SessionId: 0x0e,
  Ttl: 0x0f,
  ExtraData: 0x10,
  Info: 0x11,
  Acl: 0x12,
  Flags: 0x13,
  ValidationData: 0x14,
  Signature2: 0x15,
  Name: 0x16,
} as const
export interface TLV8Entry {
  type: number;
  data: Uint8Array;
}
export const encodeTLV8 = (entries: TLV8Entry[]): Uint8Array => {
  const parts: Uint8Array[] = []
  for (const entry of entries) {
    let offset: number = 0
    do {
      const size: number = Math.min(255, entry.data.length - offset)
      const chunk: Uint8Array<ArrayBuffer> = new Uint8Array(2 + size)
      chunk[0] = entry.type
      chunk[1] = size
      chunk.set(entry.data.subarray(offset, offset + size), 2)
      parts.push(chunk)
      offset += size
    } while (offset < entry.data.length);
  }
  return concat(...parts)
}
/** 解码并把连续的同类型项合并，返回 type → 完整数据。 */
export const decodeTLV8 = (bytes: Uint8Array): Map<number, Uint8Array> => {
  const chunks: Map<number, Uint8Array<ArrayBufferLike>[]> = new Map<number, Uint8Array[]>()
  let offset: number = 0
  while (offset + 2 <= bytes.length) {
    const type: number = bytes[offset]
    const size: number = bytes[offset + 1]
    const end: number = offset + 2 + size
    if (end > bytes.length)
      throw new Error("TLV8 数据截断")
    const list: Uint8Array<ArrayBufferLike>[] = chunks.get(type) ?? []
    list.push(bytes.subarray(offset + 2, end))
    chunks.set(type, list)
    offset = end
  }
  if (offset !== bytes.length)
    throw new Error("TLV8 尾部截断")
  const result: Map<number, Uint8Array<ArrayBufferLike>> = new Map<number, Uint8Array>()
  for (const [type, list] of chunks)
    result.set(type, concat(...list))
  return result
}
export const hasError = (tlv: Map<number, Uint8Array>): boolean => {
  const error: Uint8Array | undefined = tlv.get(TLV8Type.ErrorResponse)
  return !!error && error.length > 0
}
/** 设备返回的错误码，用于区分「配对已失效」与「代码不对」。 */
export const errorCode = (tlv: Map<number, Uint8Array>): number | null => {
  const error: Uint8Array | undefined = tlv.get(TLV8Type.ErrorResponse)
  return error && error.length > 0 ? error[0] : null
}
