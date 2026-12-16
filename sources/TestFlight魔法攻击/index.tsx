import { Navigation, Script } from "scripting"

// Explicit maintenance invocation returns without mounting AppRoot, so clearing
// a download never immediately starts the same download again.
void (async () => {
  if (Script.queryParameters?.launchTestFlight === true) {
    const { launchFromIntent } = await import("./src/relay/launchIntent")
    return launchFromIntent()
  }
  const pauseKey = "tf-relay.developer-image.pause-next-debug-run"
  if (Storage.get<boolean>(pauseKey) === true) { Storage.remove(pauseKey); return }
  const action = Script.queryParameters?.developerImageCache
  if (action === "inspect" || action === "clear") {
    const { imageCacheDirectory, imageBuild } = await import("./src/rsd/developerImage/asset")
    const directory = imageCacheDirectory()
    const before = await FileManager.exists(directory) ? await FileManager.readDirectory(directory) : []
    if (action === "clear" && await FileManager.exists(directory)) await FileManager.remove(directory)
    const { cryptexCacheDirectory } = await import("./src/rsd/developerImage/cryptexAssets")
    const cryptexDirectory = cryptexCacheDirectory()
    const cryptexBefore = await FileManager.exists(cryptexDirectory) ? await FileManager.readDirectory(cryptexDirectory) : []
    if (action === "clear" && await FileManager.exists(cryptexDirectory)) await FileManager.remove(cryptexDirectory)
    return { action, build: imageBuild, before, exists: await FileManager.exists(directory), cryptex: { before: cryptexBefore, exists: await FileManager.exists(cryptexDirectory) } }
  }
  void import("./src/accounts/clientVersion").then(module => module.startRelayClient()).catch(error => {
    console.error("TestFlight 启动版本同步失败：", error instanceof Error ? error.message : String(error))
  })
  const { AppRoot } = await import("./src/app/AppRoot")
  await Navigation.present({ element: <AppRoot />, modalPresentationStyle: "fullScreen" })
})().then(result => Script.exit(result), error => { console.error(error); Script.exit() })
