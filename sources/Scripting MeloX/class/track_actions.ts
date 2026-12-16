import { database } from "./database"
import { downloadManager } from "./download_manager"
import { favorites } from "./favorites"
import { Track } from "./models"
import { neteaseAPI } from "./netease/api"
import { player } from "./player"
import { settings } from "./settings"

/** Insert as next track — no blocking alert (context menus should stay snappy). */
export async function enqueueTrackAsNext(track: Track): Promise<void> {
  player.enqueueNext(track)
}

/**
 * Pick a local playlist via actionSheet (tap labels), not numbered prompt input.
 * Returns true when the track was added.
 */
export async function addTrackToLocalPlaylist(track: Track): Promise<boolean> {
  await database.init()
  await database.upsertTrack(track)

  let playlists = await database.getPlaylists()
  if (playlists.length === 0) {
    const create = await Dialog.confirm({
      title: "还没有本地歌单",
      message: "先创建一个本地歌单，再把这首歌加进去？",
      confirmLabel: "新建歌单",
      cancelLabel: "取消",
    })
    if (!create) return false
    const name = await Dialog.prompt({ title: "新建本地歌单", placeholder: "歌单名称" })
    if (!name?.trim()) return false
    const created = await database.createPlaylist(name.trim())
    await database.addToPlaylist(created.id, track.id)
    await Dialog.alert({ title: "已加入", message: `已加入「${created.name}」` })
    return true
  }

  // Cap visible rows: actionSheet is a tap list; keep it scannable.
  const MAX_ROWS = 8
  const visible = playlists.slice(0, MAX_ROWS)
  const actions: { label: string }[] = visible.map((p) => ({
    label: `${p.name}（${p.musicCount}）`,
  }))
  if (playlists.length > MAX_ROWS) {
    actions.push({ label: "更多歌单…" })
  }
  actions.push({ label: "新建歌单" })

  const index = await Dialog.actionSheet({
    title: "加入本地歌单",
    message: track.title,
    actions,
  })
  if (index == null) return false

  // "新建歌单" is always last.
  if (index === actions.length - 1) {
    const name = await Dialog.prompt({ title: "新建本地歌单", placeholder: "歌单名称" })
    if (!name?.trim()) return false
    const created = await database.createPlaylist(name.trim())
    await database.addToPlaylist(created.id, track.id)
    await Dialog.alert({ title: "已加入", message: `已加入「${created.name}」` })
    return true
  }

  // "更多歌单…" — fall back to a full numbered list only when > MAX_ROWS.
  if (playlists.length > MAX_ROWS && index === actions.length - 2) {
    return pickLocalPlaylistByPrompt(track, playlists)
  }

  if (index < 0 || index >= visible.length) return false
  const target = visible[index]
  await database.addToPlaylist(target.id, track.id)
  await Dialog.alert({ title: "已加入", message: `已加入「${target.name}」` })
  return true
}

async function pickLocalPlaylistByPrompt(
  track: Track,
  playlists: Awaited<ReturnType<typeof database.getPlaylists>>,
): Promise<boolean> {
  const labels = playlists.map((p, i) => `${i + 1}. ${p.name}（${p.musicCount}）`).join("\n")
  const choice = await Dialog.prompt({
    title: "加入本地歌单",
    message: `输入序号选择歌单：\n${labels}`,
    placeholder: "例如 1",
  })
  if (!choice?.trim()) return false
  const idx = Number(choice.trim()) - 1
  if (!Number.isFinite(idx) || idx < 0 || idx >= playlists.length) {
    await Dialog.alert({ title: "无效选择", message: "请输入列表中的序号" })
    return false
  }
  const target = playlists[idx]
  await database.addToPlaylist(target.id, track.id)
  await Dialog.alert({ title: "已加入", message: `已加入「${target.name}」` })
  return true
}

/**
 * Add a track to one of the user's own NetEase Cloud playlists (not a local DB
 * playlist). Presents an actionSheet of the account's created playlists.
 */
export async function addTrackToNeteasePlaylist(track: Track): Promise<boolean> {
  if (!settings.isLoggedIn()) {
    await Dialog.alert({ title: "未登录", message: "请先登录网易云账号" })
    return false
  }
  const profile = settings.getProfile()
  if (!profile?.userId) {
    await Dialog.alert({ title: "无法获取账号", message: "请重新登录后重试" })
    return false
  }

  let playlists
  try {
    playlists = await neteaseAPI.createdPlaylists(profile.userId)
  } catch (error) {
    await Dialog.alert({ title: "加载歌单失败", message: cleanupError(error) })
    return false
  }
  if (playlists.length === 0) {
    await Dialog.alert({ title: "没有自建歌单", message: "你的网易云账号还没有可编辑的歌单" })
    return false
  }

  const MAX_ROWS = 8
  const visible = playlists.slice(0, MAX_ROWS)
  const actions = visible.map((p) => ({
    label: p.trackCount != null ? `${p.name}（${p.trackCount}）` : p.name,
  }))
  if (playlists.length > MAX_ROWS) {
    actions.push({ label: "更多歌单…" })
  }

  const index = await Dialog.actionSheet({
    title: "添加到网易云歌单",
    message: track.title,
    actions,
  })
  if (index == null) return false

  let target = visible[index]
  if (playlists.length > MAX_ROWS && index === actions.length - 1) {
    const labels = playlists
      .map((p, i) => `${i + 1}. ${p.name}${p.trackCount != null ? `（${p.trackCount}）` : ""}`)
      .join("\n")
    const choice = await Dialog.prompt({
      title: "添加到网易云歌单",
      message: `输入序号选择歌单：\n${labels}`,
      placeholder: "例如 1",
    })
    if (!choice?.trim()) return false
    const idx = Number(choice.trim()) - 1
    if (!Number.isFinite(idx) || idx < 0 || idx >= playlists.length) {
      await Dialog.alert({ title: "无效选择", message: "请输入列表中的序号" })
      return false
    }
    target = playlists[idx]
  } else if (index < 0 || index >= visible.length) {
    return false
  }

  try {
    await neteaseAPI.manipulatePlaylistTracks(target.id, [track.neteaseId], true)
    await Dialog.alert({ title: "已添加", message: `已添加到「${target.name}」` })
    return true
  } catch (error) {
    const raw = String(error ?? "")
    if (raw.includes("502") || raw.includes("已存在") || raw.includes("exist")) {
      await Dialog.alert({ title: "已在歌单中", message: `「${track.title}」已在「${target.name}」里` })
      return false
    }
    await Dialog.alert({ title: "添加失败", message: cleanupError(error) })
    return false
  }
}

function cleanupError(error: unknown): string {
  return (
    String(error ?? "")
      .replace(/^Error:\s*/, "")
      .replace(/^NeteaseAPIError:\s*/, "")
      .trim() || "操作失败，请稍后重试"
  )
}

export async function downloadTrackWithFeedback(track: Track): Promise<boolean> {
  try {
    await downloadManager.init()
    if (await downloadManager.isDownloaded(track.id)) {
      await Dialog.alert({ title: "已下载", message: `「${track.title}」本地已有音频` })
      return true
    }

    await downloadManager.downloadTrack(track)
    await Dialog.alert({ title: "下载完成", message: `「${track.title}」已保存到本地` })
    return true
  } catch (error) {
    await Dialog.alert({
      title: "下载失败",
      message: friendlyDownloadError(error, track.title),
    })
    return false
  }
}

export async function shareTrack(track: Track): Promise<void> {
  const url = `https://music.163.com/song?id=${track.neteaseId}`
  const text = `${track.title} - ${track.artist}\n${url}`
  try {
    await ShareSheet.present([text, url])
  } catch (error) {
    await Dialog.alert({
      title: "分享失败",
      message: String(error ?? "无法打开系统分享"),
    })
  }
}

/** Local playlist always; NetEase cloud playlist when logged in + netease track. */
export async function addToPlaylistMenu(track: Track): Promise<void> {
  if (track.provider === "netease" && settings.isLoggedIn()) {
    const choice = await Dialog.actionSheet({
      title: "加入歌单",
      message: track.title,
      actions: [{ label: "本地歌单" }, { label: "网易云歌单" }],
    })
    if (choice == null) return
    if (choice === 0) {
      await addTrackToLocalPlaylist(track)
      return
    }
    if (choice === 1) {
      await addTrackToNeteasePlaylist(track)
      return
    }
    return
  }
  await addTrackToLocalPlaylist(track)
}

/**
 * Unified "more" sheet for rows and the full player ⋯ button.
 * Order is stable so index dispatch stays simple; optional trailing delete.
 */
export async function trackQuickActions(
  track: Track,
  options?: {
    allowDelete?: boolean
    onChanged?: () => void | Promise<void>
  },
): Promise<void> {
  const isFavorite = favorites.get(track.id, track.isFavorite)
  // Build with explicit ids so optional trailing delete never shifts indices.
  type ActionId = "next" | "favorite" | "download" | "share" | "playlist" | "delete"
  const items: { id: ActionId; label: string; destructive?: boolean }[] = [
    { id: "next", label: "下一首播放" },
    { id: "favorite", label: isFavorite ? "取消收藏" : "收藏" },
    { id: "download", label: track.isDownloaded ? "重新下载" : "下载" },
    { id: "share", label: "分享" },
    { id: "playlist", label: "加入歌单" },
  ]
  if (options?.allowDelete) {
    items.push({ id: "delete", label: "删除本地记录", destructive: true })
  }

  const index = await Dialog.actionSheet({
    title: track.title,
    message: `${track.artist} · ${track.album}`,
    actions: items.map(({ label, destructive }) => ({ label, destructive })),
  })
  if (index == null || index < 0 || index >= items.length) return

  const picked = items[index].id
  switch (picked) {
    case "next":
      await enqueueTrackAsNext(track)
      return
    case "favorite":
      await favorites.toggle(track)
      await options?.onChanged?.()
      return
    case "download":
      await downloadTrackWithFeedback(track)
      await options?.onChanged?.()
      return
    case "share":
      await shareTrack(track)
      return
    case "playlist":
      await addToPlaylistMenu(track)
      await options?.onChanged?.()
      return
    case "delete": {
      const remove = await Dialog.confirm({
        title: "删除本地记录",
        message: "音频文件也会删除，确定继续？",
        confirmLabel: "删除",
        cancelLabel: "取消",
      })
      if (remove) {
        await database.deleteTrack(track.id)
        await options?.onChanged?.()
      }
      return
    }
  }
}

function friendlyDownloadError(error: unknown, title: string): string {
  const raw = String(error ?? "")
  if (raw.includes("无可用下载地址") || raw.includes("没有可用播放地址")) {
    return `「${title}」暂无下载地址（可能需要 VIP 或无版权）`
  }
  if (raw.includes("登录") || raw.toLowerCase().includes("login")) {
    return "登录状态失效，请重新登录后再下载"
  }
  if (
    raw.includes("网络") ||
    raw.toLowerCase().includes("network") ||
    raw.toLowerCase().includes("timeout")
  ) {
    return "网络异常，下载失败，请稍后重试"
  }
  const cleaned = raw.replace(/^Error:\s*/, "").replace(/^NeteaseAPIError:\s*/, "").trim()
  return cleaned ? `「${title}」${cleaned}` : `「${title}」下载失败`
}
