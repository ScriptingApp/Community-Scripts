import { Intent, Script } from "scripting"

const main = async (): Promise<void> => {
  let result: string
  try {
    // intent 环境不直接使用主 App 的 VPN 和后台保活 API。
    const reply = await Script.run<string>({
      name: Script.name,
      queryParameters: { launchTestFlight: true },
    })
    if (typeof reply !== "string" || !reply) throw new Error("主脚本未返回启动结果")
    result = reply
  } catch (error: unknown) {
    result = `TestFlight 启动失败：${error instanceof Error ? error.message : String(error)}`
    console.error(result)
  }
  Script.exit(Intent.text(result))
}

void main()
