import createModule from "./apple-auth.mjs"

const decode = value => Uint8Array.from(atob(value), character => character.charCodeAt(0))
const seconds = () => Math.floor(Date.now() / 1000)

export const open = async options => {
  const module = await createModule(options)
  const invoke = (name, args) => {
    const buffers = []
    try {
      const parameters = args.flatMap(argument => {
        if (!(argument instanceof Uint8Array)) return [argument]
        const pointer = module._malloc(Math.max(argument.length, 1))
        if (!pointer) throw new Error("WASM allocation failed")
        buffers.push([pointer, argument.length])
        module.HEAPU8.set(argument, pointer)
        return [pointer, argument.length]
      })
      if (module[name](...parameters) !== 1)
        throw new Error(module.UTF8ToString(module._auth_error()) || "WASM operation failed")
      return module.UTF8ToString(module._auth_result())
    } finally {
      for (const [pointer, length] of buffers) {
        module.HEAPU8.fill(0, pointer, pointer + length)
        module._free(pointer)
      }
    }
  }

  return {
    sapBegin: certificate => JSON.parse(invoke("_auth_sap_begin", [decode(certificate)])),
    sapFinish: (id, reply) => { invoke("_auth_sap_finish", [id, decode(reply)]) },
    sapSign: (id, body) => invoke("_auth_sap_sign", [id, decode(body)]),
    sapClose: id => { module._auth_sap_close(id) },
    amdBegin: (challenge, savedHardware) => {
      const hardware = savedHardware ? decode(savedHardware) : globalThis.crypto.getRandomValues(new Uint8Array(20))
      const request = invoke("_auth_amd_begin", [decode(challenge), hardware, seconds()])
      return { hardware: btoa(String.fromCharCode(...hardware)), request }
    },
    amdFinish: (hardware, reply, key) => invoke("_auth_amd_finish", [decode(reply), decode(key), decode(hardware)]),
    amdHeaders: (hardware, profile) => JSON.parse(invoke("_auth_amd_headers", [decode(profile), decode(hardware), seconds()])),
    amdClose: () => { module._auth_amd_close() },
    kbsync: (dsid, hardwareHex) => {
      if (typeof dsid !== "string" || !/^[0-9]{1,20}$/.test(dsid) || BigInt(dsid) === 0n || BigInt(dsid) > 0xffffffffffffffffn)
        throw new Error("DSID must be a nonzero uint64 decimal string")
      if (typeof hardwareHex !== "string" || !/^(?:[a-f0-9]{12}|[a-f0-9]{40})$/i.test(hardwareHex))
        throw new Error("Invalid kbSync hardware identity")
      const hardware = Uint8Array.from(hardwareHex.match(/../g), value => parseInt(value, 16))
      return invoke("_auth_kbsync", [new TextEncoder().encode(dsid), hardware])
    },
  }
}
