import { Intent, Script } from "scripting"
import { downloadVideo } from "./services/douyin"
import { askSaveMode, saveResult } from "./services/file-actions"
import { getPreferences } from "./services/preferences"
import { extractFirstURL } from "./utils/common"

function resolveInputURL(): string | null {
  if (Intent.urlsParameter?.length) {
    return Intent.urlsParameter[0]
  }

  if (Intent.textsParameter?.length) {
    for (const text of Intent.textsParameter) {
      const found = extractFirstURL(text)
      if (found) return found
    }
  }

  const shortcut = Intent.shortcutParameter
  if (shortcut?.type === "fileURL" && typeof shortcut.value === "string") {
    return shortcut.value
  }
  if (shortcut?.type === "text" && typeof shortcut.value === "string") {
    return extractFirstURL(shortcut.value)
  }

  return null
}

async function handleError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  await Pasteboard.setString(message)
  await Dialog.alert({
    title: "抖音下载失败",
    message: `${message}\n\n错误信息已复制到剪贴板。`,
    buttonLabel: "好",
  })
  Script.exit(Intent.text(`抖音下载失败：${message}`))
}

async function run() {
  try {
    const url = resolveInputURL()
    if (!url) {
      throw new Error("未从分享内容中找到可用链接，请确认分享的是抖音链接或包含 URL 的文本。")
    }

    const preferences = getPreferences()
    const mode = preferences.defaultSaveMode === "ask"
      ? await askSaveMode()
      : preferences.defaultSaveMode

    if (!mode) {
      Script.exit(Intent.text("已取消下载。"))
      return
    }

    const logs: string[] = []
    const download = await downloadVideo(url, {
      preferNoWatermark: preferences.preferNoWatermark,
      onLog: (message: string) => {
        logs.push(message)
      },
    })
    const save = await saveResult(download, mode)

    Script.exit(
      Intent.json({
        ok: true,
        mode: save.mode,
        message: save.message,
        title: download.extracted.title,
        pageURL: download.extracted.pageURL,
        canonical: download.extracted.canonical,
        finalURL: download.finalURL,
        bytesWritten: download.bytesWritten,
        localFilePath: download.filePath,
        preferNoWatermark: preferences.preferNoWatermark,
        matchedCandidateLabel: download.matchedCandidateLabel,
        logs,
      })
    )
  } catch (error) {
    await handleError(error)
  }
}

run()
