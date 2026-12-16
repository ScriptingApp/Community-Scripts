import {
  Button,
  HStack,
  List,
  Navigation,
  NavigationStack,
  ProgressView,
  Script,
  Section,
  Spacer,
  Text,
  TextField,
  Toggle,
  VStack,
  useEffect,
  useState,
} from "scripting"
import { downloadVideo, type DownloadProgress, type DownloadSuccess } from "./services/douyin"
import {
  clearHistoryRecords,
  deleteHistoryRecord,
  initDatabase,
  insertHistory,
  listHistory,
  type HistoryRecord,
} from "./services/history"
import { postDownloadAction, exportFilePathToFiles, saveFilePathToPhotos } from "./services/file-actions"
import { getPreferences, persistPreferences, type Preferences, type SaveMode } from "./services/preferences"
import { extractFirstURL, formatBytes, formatDate } from "./utils/common"

declare const openURL: (url: string) => Promise<boolean>

function HistoryRow(props: {
  item: HistoryRecord
  onRefresh: () => Promise<void>
  onStatus: (text: string) => void
}) {
  const { item, onRefresh, onStatus } = props

  const openActions = async () => {
    const fileExists = await FileManager.exists(item.file_path)
    const result = await Dialog.actionSheet({
      title: item.title || item.file_name,
      message: `${formatDate(item.created_at)} · ${formatBytes(item.bytes_written)}`,
      actions: [
        { label: "分享文件" },
        { label: "保存到相册" },
        { label: "导出到文件" },
        { label: "打开原始页面" },
        { label: "复制原始链接" },
        { label: fileExists ? "删除记录并删除文件" : "删除记录", destructive: true },
      ],
      cancelButton: true,
    })

    if (result == null) return

    try {
      if (result === 0) {
        if (!fileExists) throw new Error("本地文件不存在")
        await ShareSheet.present([item.file_path])
        onStatus("已打开分享面板。")
        return
      }
      if (result === 1) {
        if (!fileExists) throw new Error("本地文件不存在")
        await saveFilePathToPhotos(item.file_path, item.file_name)
        onStatus("已保存到相册。")
        return
      }
      if (result === 2) {
        if (!fileExists) throw new Error("本地文件不存在")
        const exportedPath = await exportFilePathToFiles(item.file_path, item.file_name)
        onStatus(`已导出到文件：${exportedPath}`)
        return
      }
      if (result === 3) {
        await openURL(item.page_url || item.source_url)
        return
      }
      if (result === 4) {
        await Pasteboard.setString(item.source_url)
        onStatus("已复制原始链接到剪贴板。")
        return
      }
      if (result === 5) {
        if (fileExists) {
          await FileManager.remove(item.file_path)
        }
        await deleteHistoryRecord(item.id)
        await onRefresh()
        onStatus("已删除记录。")
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      onStatus(`操作失败：${message}`)
      await Dialog.alert({ title: "操作失败", message })
    }
  }

  return (
    <VStack
      key={item.id}
      alignment="leading"
      spacing={6}
      onTapGesture={openActions}
      trailingSwipeActions={{
        allowsFullSwipe: false,
        actions: [
          <Button
            title="删除"
            role="destructive"
            action={async () => {
              await deleteHistoryRecord(item.id)
              await onRefresh()
              onStatus("已删除历史记录。")
            }}
          />,
        ],
      }}
    >
      <HStack>
        <Text font="headline" lineLimit={1}>{item.title || item.file_name}</Text>
        <Spacer />
        <Text font="caption" foregroundStyle="secondaryLabel">{formatBytes(item.bytes_written)}</Text>
      </HStack>
      <Text font="caption" foregroundStyle="secondaryLabel" lineLimit={2}>{item.description || item.source_url}</Text>
      <Text font="caption2" foregroundStyle="secondaryLabel" lineLimit={1}>命中策略：{item.matched_candidate_label || "未知"}</Text>
      <HStack>
        <Text font="caption2" foregroundStyle="secondaryLabel">{formatDate(item.created_at)}</Text>
        <Spacer />
        <Text font="caption2" foregroundStyle="secondaryLabel">点击查看操作</Text>
      </HStack>
    </VStack>
  )
}

function View() {
  const dismiss = Navigation.useDismiss()
  const [inputURL, setInputURL] = useState("")
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState("准备就绪。可粘贴抖音链接后直接下载。")
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress>({
    fraction: 0,
    stage: "未开始",
  })
  const [downloadLogs, setDownloadLogs] = useState<string[]>([])
  const [history, setHistory] = useState<HistoryRecord[]>([])
  const [lastDownloaded, setLastDownloaded] = useState<DownloadSuccess | null>(null)
  const [preferences, setPreferences] = useState<Preferences>(getPreferences())

  const refreshHistory = async () => {
    const list = await listHistory()
    setHistory(list)
  }

  const updatePreferences = (next: Preferences) => {
    setPreferences(next)
    persistPreferences(next)
  }

  const appendLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString("zh-CN", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    setDownloadLogs((current) => [`[${timestamp}] ${message}`, ...current].slice(0, 60))
  }

  useEffect(() => {
    initDatabase()
      .then(refreshHistory)
      .catch((error: unknown) => {
        setStatus(`初始化失败：${error instanceof Error ? error.message : String(error)}`)
      })
  }, [])

  const pasteFromClipboard = async () => {
    const text = await Pasteboard.getString()
    if (!text) {
      setStatus("剪贴板中没有文本内容。")
      return
    }
    setInputURL(text)
    setStatus("已从剪贴板读取链接。")
  }

  const handleDownload = async () => {
    const rawInput = inputURL.trim()
    const url = extractFirstURL(rawInput) || rawInput
    if (!url) {
      setStatus("请先输入抖音分享链接。")
      return
    }

    setLoading(true)
    setDownloadLogs([])
    setDownloadProgress({ fraction: 0.01, stage: "准备开始" })
    setStatus("正在分析分享页面…")
    appendLog(`收到下载任务：${url}`)
    if (url !== rawInput) {
      appendLog("已从分享文本中自动提取 URL。")
    }

    try {
      const download = await downloadVideo(url, {
        preferNoWatermark: preferences.preferNoWatermark,
        onProgress: (progress: DownloadProgress) => {
          setDownloadProgress(progress)
          setStatus(progress.stage)
        },
        onLog: appendLog,
      })
      appendLog(`下载成功，命中策略：${download.matchedCandidateLabel}`)
      setDownloadProgress({ fraction: 0.96, stage: "正在写入历史记录" })
      await insertHistory(download)
      await refreshHistory()
      setLastDownloaded(download)
      appendLog("历史记录已写入。")
      setDownloadProgress({ fraction: 0.98, stage: "正在执行下载后动作" })
      const resultMessage = await postDownloadAction(download, preferences.defaultSaveMode)
      appendLog(`下载后动作完成：${resultMessage}`)
      setDownloadProgress({ fraction: 1, stage: "全部完成" })
      setStatus(`下载成功：${download.fileName} · ${resultMessage}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      appendLog(`下载失败：${message}`)
      setStatus(`下载失败：${message}`)
      await Dialog.alert({
        title: "下载失败",
        message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleClearHistory = async () => {
    if (!history.length) {
      setStatus("当前没有历史记录可清空。")
      return
    }

    const result = await Dialog.actionSheet({
      title: "清空历史记录",
      message: "仅删除历史记录，不删除本地下载文件。",
      actions: [{ label: "清空", destructive: true }],
      cancelButton: true,
    })

    if (result !== 0) return

    await clearHistoryRecords()
    await refreshHistory()
    setStatus("已清空历史记录。")
  }

  const chooseDefaultSaveMode = async () => {
    const result = await Dialog.actionSheet({
      title: "默认保存方式",
      message: "下载成功后默认如何处理文件？",
      actions: [
        { label: "每次询问" },
        { label: "自动保存到相册" },
        { label: "自动导出到文件" },
      ],
      cancelButton: true,
    })

    if (result == null) return

    const nextMode: SaveMode = result === 1 ? "photos" : result === 2 ? "files" : "ask"
    updatePreferences({
      ...preferences,
      defaultSaveMode: nextMode,
    })
    setStatus(`默认保存方式已更新为：${nextMode === "ask" ? "每次询问" : nextMode === "photos" ? "自动保存到相册" : "自动导出到文件"}`)
  }

  return (
    <NavigationStack>
      <List
        navigationTitle="抖音分享下载"
        navigationBarTitleDisplayMode="inline"
        toolbar={{
          cancellationAction: <Button title="关闭" action={dismiss} />,
          topBarTrailing: <Button title="刷新" action={() => void refreshHistory()} />,
        }}
      >
        <Section
          header={<Text>下载链接</Text>}
          footer={<Text font="caption" foregroundStyle="secondaryLabel">支持直接粘贴抖音分享短链、包含链接的完整分享文本，或从分享菜单使用同名 intent 脚本。</Text>}
        >
          <TextField
            title="抖音链接"
            value={inputURL}
            onChanged={setInputURL}
            prompt="https://v.douyin.com/..."
          />
          <HStack>
            <Button title="从剪贴板粘贴" action={() => void pasteFromClipboard()} />
            <Spacer />
            <Button title={loading ? "下载中…" : "开始下载"} action={() => void handleDownload()} />
          </HStack>
        </Section>

        <Section title="下载偏好">
          <Text foregroundStyle="secondaryLabel">
            默认保存方式：{preferences.defaultSaveMode === "ask" ? "每次询问" : preferences.defaultSaveMode === "photos" ? "自动保存到相册" : "自动导出到文件"}
          </Text>
          <Button title="修改默认保存方式" action={() => void chooseDefaultSaveMode()} />
          <Toggle
            title="优先尝试无水印候选地址"
            value={preferences.preferNoWatermark}
            onChanged={(value) => updatePreferences({
              ...preferences,
              preferNoWatermark: value,
            })}
          />
        </Section>

        <Section title="状态">
          {loading ? (
            <VStack alignment="leading" spacing={8}>
              <ProgressView value={downloadProgress.fraction} total={1} />
              <Text>{downloadProgress.stage}</Text>
              <Text font="caption" foregroundStyle="secondaryLabel">当前进度：{Math.round(downloadProgress.fraction * 100)}%</Text>
            </VStack>
          ) : (
            <Text foregroundStyle="secondaryLabel">{status}</Text>
          )}
        </Section>

        <Section
          header={<Text>下载日志</Text>}
          footer={<Text font="caption" foregroundStyle="secondaryLabel">展示本次下载过程中的页面分析、候选构造与命中结果。</Text>}
        >
          {downloadLogs.length === 0 ? (
            <Text foregroundStyle="secondaryLabel">当前还没有下载日志。开始一次下载后会在这里显示过程。</Text>
          ) : (
            downloadLogs.map((log, index) => (
              <Text key={`${index}-${log}`} font="caption" foregroundStyle="secondaryLabel">{log}</Text>
            ))
          )}
        </Section>

        {lastDownloaded ? (
          <Section title="最近下载成功">
            <VStack alignment="leading" spacing={6}>
              <Text font="headline" lineLimit={1}>{lastDownloaded.extracted.title || lastDownloaded.fileName}</Text>
              <Text font="caption" foregroundStyle="secondaryLabel">{formatBytes(lastDownloaded.bytesWritten)} · {formatDate(lastDownloaded.createdAt)}</Text>
              <Text font="caption" foregroundStyle="secondaryLabel">命中策略：{lastDownloaded.matchedCandidateLabel}</Text>
              <HStack>
                <Button title="分享文件" action={() => void ShareSheet.present([lastDownloaded.filePath])} />
                <Spacer />
                <Button title="打开原页面" action={() => void openURL(lastDownloaded.extracted.pageURL)} />
              </HStack>
            </VStack>
          </Section>
        ) : null}

        <Section
          header={<Text>{`下载历史 (${history.length})`}</Text>}
          footer={<Text font="caption" foregroundStyle="secondaryLabel">点击记录可打开更多操作；左滑可快速删除历史记录。</Text>}
        >
          {history.length === 0 ? (
            <Text foregroundStyle="secondaryLabel">还没有下载历史。可以先输入一个链接试试。</Text>
          ) : (
            history.map((item) => (
              <HistoryRow
                key={item.id}
                item={item}
                onRefresh={refreshHistory}
                onStatus={setStatus}
              />
            ))
          )}
        </Section>

        <Section title="更多操作">
          <Button title="清空历史记录" role="destructive" action={() => void handleClearHistory()} />
        </Section>
      </List>
    </NavigationStack>
  )
}

async function run() {
  await Navigation.present({
    element: <View />,
  })
  Script.exit()
}

run()
