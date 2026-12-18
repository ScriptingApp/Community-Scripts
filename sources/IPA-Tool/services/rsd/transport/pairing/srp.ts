import { randomBytes, timingSafeEqual } from "node:crypto"
import { digest, utf8 } from "./crypto"

const primeHex = "FFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74" +
  "020BBEA63B139B22514A08798E3404DDEF9519B3CD3A431B302B0A6DF25F1437" +
  "4FE1356D6D51C245E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7ED" +
  "EE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3DC2007CB8A163BF05" +
  "98DA48361C55D39A69163FA8FD24CF5F83655D23DCA3AD961C62F356208552BB" +
  "9ED529077096966D670C354E4ABC9804F1746C08CA18217C32905E462E36CE3B" +
  "E39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9DE2BCBF695581718" +
  "3995497CEA956AE515D2261898FA051015728E5A8AAAC42DAD33170D04507A33" +
  "A85521ABDF1CBA64ECFB850458DBEF0A8AEA71575D060C7DB3970F85A6E1E4C7" +
  "ABF5AE8CDB0933D71E8C94E04A25619DCEE3D2261AD2EE6BF12FFA06D98A0864" +
  "D87602733EC86A64521F2B18177B200CBBE117577A615D6C770988C0BAD946E2" +
  "08E24FA074E5AB3143DB5BFCE0FD108E4B82D120A93AD2CAFFFFFFFFFFFFFFFF"
const prime = BigInt(`0x${primeHex}`)
const integer = (bytes: Uint8Array) => BigInt(`0x${Buffer.from(bytes).toString("hex") || "0"}`)
const bytesOf = (value: bigint, size = 0) => {
  const hex = value.toString(16)
  return new Uint8Array(Buffer.from(hex.padStart(Math.max(size * 2, hex.length + hex.length % 2), "0"), "hex"))
}
const power = (base: bigint, exponent: bigint) => {
  let result = 1n
  let factor = base % prime
  for (let remaining = exponent; remaining; remaining >>= 1n) {
    if (remaining & 1n) result = result * factor % prime
    factor = factor * factor % prime
  }
  return result
}

export const createPairingSrp = async () => {
  const salt = new Uint8Array(randomBytes(16))
  const credentials = await digest(utf8("Pair-Setup:000000"))
  const password = await digest(salt, credentials)
  credentials.fill(0)
  const verifier = power(5n, integer(password))
  password.fill(0)
  const multiplier = integer(await digest(bytesOf(prime, 384), bytesOf(5n, 384)))
  const secretBytes = new Uint8Array(randomBytes(32))
  let secret = integer(secretBytes)
  secretBytes.fill(0)
  if (!secret) throw new Error("RSD_PAIRING_REPLY")
  const publicKey = bytesOf((multiplier * verifier + power(5n, secret)) % prime, 384)
  return {
    salt, publicKey,
    verify: async (clientPublic: Uint8Array, clientProof: Uint8Array) => {
      if (!secret || !clientPublic.length || clientPublic.length > 384 || clientProof.length !== 64)
        throw new Error("RSD_PAIRING_REJECTED")
      const client = integer(clientPublic)
      if (!client || client >= prime) throw new Error("RSD_PAIRING_REJECTED")
      const scrambling = integer(await digest(bytesOf(client, 384), publicKey))
      if (!scrambling) throw new Error("RSD_PAIRING_REJECTED")
      const shared = bytesOf(power(client * power(verifier, scrambling) % prime, secret))
      const sessionKey = await digest(shared)
      shared.fill(0)
      const hashedPrime = await digest(bytesOf(prime, 384))
      const hashedGenerator = await digest(Uint8Array.of(5))
      const xor = hashedPrime.map((byte, index) => byte ^ hashedGenerator[index])
      const expected = await digest(xor, await digest(utf8("Pair-Setup")), salt, bytesOf(client), publicKey, sessionKey)
      if (!timingSafeEqual(clientProof, expected)) {
        sessionKey.fill(0)
        throw new Error("RSD_PAIRING_REJECTED")
      }
      return { sessionKey, proof: await digest(bytesOf(client), clientProof, sessionKey) }
    },
    close: () => { secret = 0n },
  }
}
