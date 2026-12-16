import {
  Button,
  HStack,
  Image,
  List,
  LiveActivity,
  NavigationStack,
  Picker,
  Script,
  Section,
  Spacer,
  Text,
  TextField,
  Toggle,
  VStack,
  useEffect,
  useRef,
  useState,
} from "scripting"
import { database } from "../../class/database"
import { fileManager } from "../../class/file_manager"
import { lyricsActivity } from "../../class/lyrics_activity"
import { player } from "../../class/player"
import {
  loginWithWebView,
  logout,
  promptReloginIfNeeded,
  refreshProfile,
  saveCookieManually,
  validateLoginSession,
} from "../../class/netease/auth"
import { MusicQuality } from "../../class/netease/types"
import { LyricsMotionMode, settings, StorageLocation } from "../../class/settings"
import { ACCENT } from "../../class/theme"

const DEVELOPER_TELEGRAM = "https://t.me/me888888888888"
const ORIGINAL_PROJECT = "https://github.com/youshen2/MeloX"

const QUALITY_OPTIONS: MusicQuality[] = ["standard", "higher", "exhigh", "lossless"]
const QUALITY_LABELS: Record<MusicQuality, string> = {
  standard: "标准 128k",
  higher: "较高 192k",
  exhigh: "极高 320k",
  lossless: "无损",
}

const LOCATION_OPTIONS: StorageLocation[] = ["appGroup", "iCloud"]
const LOCATION_LABELS: Record<StorageLocation, string> = {
  appGroup: "App 本地",
  iCloud: "iCloud",
}

const LYRICS_MOTION_OPTIONS: LyricsMotionMode[] = ["full", "reduced"]
const LYRICS_MOTION_LABELS: Record<LyricsMotionMode, string> = {
  full: "完整",
  reduced: "减弱",
}

export function SettingView(props?: {
  onExit?: () => void
  showExit?: boolean
  /** When true, skip wrapping NavigationStack (already inside one, e.g. Home). */
  embed?: boolean
}) {
  const showExit = props?.showExit ?? Script.env === "index"
  const exit = props?.onExit ?? (() => Script.minimize())
  const page = <SettingsPage onExit={exit} showExit={showExit} />
  if (props?.embed) return page
  return <NavigationStack>{page}</NavigationStack>
}

function SettingsPage(props: { onExit: () => void; showExit: boolean }) {
  const [profileName, setProfileName] = useState(settings.getProfile()?.nickname || "")
  const [avatarUrl, setAvatarUrl] = useState(settings.getProfile()?.avatarUrl || "")
  const [loggedIn, setLoggedIn] = useState(settings.isLoggedIn())
  const [quality, setQuality] = useState<MusicQuality>(settings.getQuality())
  const [location, setLocation] = useState<StorageLocation>(settings.getStorageLocation())
  const [lyricsMotion, setLyricsMotion] = useState<LyricsMotionMode>(settings.getLyricsMotionMode())
  const [lockScreenLyrics, setLockScreenLyrics] = useState(settings.getLockScreenLyricsEnabled())
  const [cookieDraft, setCookieDraft] = useState("")
  const [storageSize, setStorageSize] = useState(0)
  const [cacheSize, setCacheSize] = useState(0)
  const [trackCount, setTrackCount] = useState(0)
  const [authBusy, setAuthBusy] = useState(false)
  const authRequest = useRef(0)
  const lifecycle = useRef(0)

  useEffect(() => {
    const generation = ++lifecycle.current
    void loadStorage(generation).catch((error) => console.error(error))
    void checkLoginSession(generation).catch((error) => console.error(error))
    return () => {
      lifecycle.current++
      authRequest.current++
    }
  }, [])

  async function loadStorage(generation = lifecycle.current) {
    try {
      await fileManager.init()
      await database.init()
      const [nextStorage, nextCache, tracks] = await Promise.all([
        fileManager.getStorageSize(),
        fileManager.getOnlineCacheSize(),
        database.getAllTracks(),
      ])
      if (generation !== lifecycle.current) return
      setStorageSize(nextStorage)
      setCacheSize(nextCache)
      setTrackCount(tracks.length)
    } catch {
      // ignore
    }
  }

  async function checkLoginSession(generation = lifecycle.current) {
    if (!settings.isLoggedIn() || authBusy) return
    const request = ++authRequest.current
    const result = await validateLoginSession()
    if (generation !== lifecycle.current || request !== authRequest.current) return
    setLoggedIn(settings.isLoggedIn())
    setProfileName(settings.getProfile()?.nickname || result.nickname || "")
    setAvatarUrl(settings.getProfile()?.avatarUrl || "")
    if (result.expired) {
      await promptReloginIfNeeded(
        new Error("需要登录"),
        "检测到网易云登录已失效，请重新登录后继续使用云歌单和会员内容。",
        { force: true },
      )
      if (request !== authRequest.current) return
      setLoggedIn(settings.isLoggedIn())
      setProfileName(settings.getProfile()?.nickname || "")
      setAvatarUrl(settings.getProfile()?.avatarUrl || "")
    }
  }

  async function clearAllDownloads() {
    try {
      await fileManager.init()
      await database.init()
      const freed = await fileManager.clearAllDownloads()
      const count = await database.clearAllDownloadFlags()
      await loadStorage()
      await Dialog.alert({
        title: "已清除",
        message: `删除 ${count} 首下载，释放约 ${formatSize(freed)}。`,
      })
    } catch (e) {
      await Dialog.alert({ title: "清除失败", message: String(e) })
    }
  }

  async function clearOnlineCache() {
    try {
      await fileManager.init()
      await database.init()
      const freed = await fileManager.clearOnlinePlaybackCache()
      const scrubbed = await database.clearRemoteAudioUrls()
      await loadStorage()
      await Dialog.alert({
        title: "已清理",
        message: `释放约 ${formatSize(freed)}，清除 ${scrubbed} 条远程地址记录。`,
      })
    } catch (e) {
      await Dialog.alert({ title: "清理失败", message: String(e) })
    }
  }

  async function clearSearchHistory() {
    try {
      await database.init()
      await database.clearSearchHistory()
      await Dialog.alert({ title: "完成", message: "搜索历史已清除" })
    } catch (e) {
      await Dialog.alert({ title: "清除失败", message: String(e) })
    }
  }

  async function handleCleanup() {
    const index = await Dialog.actionSheet({
      title: "清理",
      message: "选择要清理的内容",
      actions: [
        { label: "清除全部下载", destructive: true },
        { label: "清理在线播放缓存" },
        { label: "清除搜索历史" },
      ],
    })
    if (index == null) return
    if (index === 0) {
      const ok = await Dialog.confirm({
        title: "清除全部下载",
        message: "将删除所有已下载的歌曲音频和封面文件，曲目记录会保留但需重新下载。此操作不可撤销。",
      })
      if (ok) await clearAllDownloads()
      return
    }
    if (index === 1) {
      const ok = await Dialog.confirm({
        title: "清理在线播放缓存",
        message: "会清除临时流媒体缓存和数据库中的远程播放地址，不会删除已下载歌曲。",
      })
      if (ok) await clearOnlineCache()
      return
    }
    if (index === 2) await clearSearchHistory()
  }

  async function handleLogin() {
    if (authBusy) return
    const request = ++authRequest.current
    setAuthBusy(true)
    try {
      const result = await loginWithWebView()
      if (request !== authRequest.current) return
      await Dialog.alert({ title: result.ok ? "登录" : "登录失败", message: result.message })
      if (request !== authRequest.current) return
      setLoggedIn(settings.isLoggedIn())
      setProfileName(settings.getProfile()?.nickname || "")
      setAvatarUrl(settings.getProfile()?.avatarUrl || "")
    } finally {
      if (request === authRequest.current) setAuthBusy(false)
    }
  }

  async function handleManualCookie() {
    if (authBusy) return
    const request = ++authRequest.current
    setAuthBusy(true)
    try {
      const result = await saveCookieManually(cookieDraft)
      if (request !== authRequest.current) return
      await Dialog.alert({ title: result.ok ? "已保存" : "验证失败", message: result.message })
      if (request !== authRequest.current) return
      setLoggedIn(settings.isLoggedIn())
      setProfileName(settings.getProfile()?.nickname || "")
      setAvatarUrl(settings.getProfile()?.avatarUrl || "")
      if (result.ok) setCookieDraft("")
    } finally {
      if (request === authRequest.current) setAuthBusy(false)
    }
  }

  async function handleRefresh() {
    if (authBusy) return
    const request = ++authRequest.current
    const generation = lifecycle.current
    setAuthBusy(true)
    try {
      const name = await refreshProfile()
      if (generation !== lifecycle.current || request !== authRequest.current) return
      setProfileName(name)
      setAvatarUrl(settings.getProfile()?.avatarUrl || "")
      setLoggedIn(settings.isLoggedIn())
      await Dialog.alert({ title: "已刷新", message: name })
    } catch (e) {
      if (generation !== lifecycle.current || request !== authRequest.current) return
      const relogged = await promptReloginIfNeeded(e, "刷新资料失败，登录可能已过期。")
      if (generation !== lifecycle.current || request !== authRequest.current) return
      if (relogged) {
        setLoggedIn(settings.isLoggedIn())
        setProfileName(settings.getProfile()?.nickname || "")
        setAvatarUrl(settings.getProfile()?.avatarUrl || "")
        return
      }
      await Dialog.alert({ title: "刷新失败", message: String(e) })
    } finally {
      if (generation === lifecycle.current && request === authRequest.current) {
        setAuthBusy(false)
      }
    }
  }

  async function handleLogout() {
    const request = ++authRequest.current
    setAuthBusy(true)
    try {
      await logout()
      if (request !== authRequest.current) return
      setLoggedIn(false)
      setProfileName("")
      setAvatarUrl("")
    } finally {
      if (request === authRequest.current) setAuthBusy(false)
    }
  }

  function handleQuality(value: string) {
    const next = value as MusicQuality
    if (!QUALITY_OPTIONS.includes(next)) return
    setQuality(next)
    settings.setQuality(next)
  }

  function handleLyricsMotion(value: string) {
    const next = value as LyricsMotionMode
    if (!LYRICS_MOTION_OPTIONS.includes(next)) return
    setLyricsMotion(next)
    settings.setLyricsMotionMode(next)
  }

  async function handleLockScreenLyrics(value: boolean) {
    if (value) {
      // Live Activities can be disabled system-wide; enabling the setting then
      // would silently do nothing, so say so instead.
      const allowed = await LiveActivity.areActivitiesEnabled()
      if (!allowed) {
        await Dialog.alert({
          title: "无法开启",
          message: "系统已禁用实时活动。请在「设置 › Scripting › 实时活动」中开启后重试。",
        })
        return
      }
    }
    setLockScreenLyrics(value)
    settings.setLockScreenLyricsEnabled(value)
    if (!value) {
      // Turning it off should clear any activity already on screen.
      await lyricsActivity.stop()
      return
    }
    // ActivityKit only allows starting from the foreground, and this toggle is
    // one of the few guaranteed foreground moments — so start right here rather
    // than waiting for a playback tick that may well run while backgrounded.
    await lyricsActivity.startIfPlaying(
      player.getCurrentMusic(),
      player.getLyrics(),
      player.getCurrentTime(),
      player.getState() === "playing",
    )
  }

  async function handleLocation(value: string) {
    const next = value as StorageLocation
    if (!LOCATION_OPTIONS.includes(next) || next === location) return
    const ok = await Dialog.confirm({
      title: "切换存储位置",
      message: "切换后仅新下载文件会写入新位置，不会自动迁移已有文件。是否继续？",
    })
    if (!ok) return
    settings.setStorageLocation(next)
    setLocation(next)
    await fileManager.init()
    await database.init()
    await loadStorage()
  }

  return (
    <List
      listStyle="insetGroup"
      navigationTitle="设置"
      navigationBarTitleDisplayMode="large"
      toolbar={props.showExit ? {
        topBarLeading: [<Button title="退出" systemImage="xmark" action={props.onExit} />],
      } : undefined}
    >
      <Section
        header={<Text>账号</Text>}
      >
        <ProfileHeader
          loggedIn={loggedIn}
          name={profileName}
          avatarUrl={avatarUrl}
          onLogin={() => void handleLogin()}
        />
        {loggedIn ? (
          <>
            <Button
              title="刷新资料"
              systemImage="arrow.clockwise"
              action={() => void handleRefresh()}
              disabled={authBusy}
            />
            <Button
              title="重新登录"
              systemImage="person.crop.circle.badge.plus"
              action={() => void handleLogin()}
              disabled={authBusy}
            />
            <Button
              title="退出登录"
              systemImage="rectangle.portrait.and.arrow.right"
              role="destructive"
              action={() => void handleLogout()}
              disabled={authBusy}
            />
          </>
        ) : (
          <>
            <TextField
              title="手动 Cookie"
              value={cookieDraft}
              onChanged={setCookieDraft}
              prompt="如您知道 Cookie，可在此输入"
            />
            <Button
              title="保存 Cookie"
              systemImage="square.and.arrow.down"
              action={() => void handleManualCookie()}
              disabled={authBusy || !cookieDraft.trim()}
            />
          </>
        )}
      </Section>

      <Section header={<Text>音质</Text>} footer={<Text>优先用于播放/下载解析码率</Text>}>
        <Picker title="默认音质" value={quality} onChanged={handleQuality}>
          {QUALITY_OPTIONS.map((item) => (
            <Text key={item} tag={item}>
              {QUALITY_LABELS[item]}
            </Text>
          ))}
        </Picker>
      </Section>

      <Section
        header={<Text>歌词</Text>}
        footer={
          <Text>
            “减弱”会保留逐字填色和焦点过渡，但关闭抬升、缩放与长音增强。
            {"\n"}锁屏歌词受系统刷新频率限制，按行更新、不逐字，快歌可能略有延迟。
          </Text>
        }
      >
        <Picker title="逐字歌词动效" value={lyricsMotion} onChanged={handleLyricsMotion}>
          {LYRICS_MOTION_OPTIONS.map((item) => (
            <Text key={item} tag={item}>
              {LYRICS_MOTION_LABELS[item]}
            </Text>
          ))}
        </Picker>
        <Toggle title="锁屏歌词" value={lockScreenLyrics} onChanged={handleLockScreenLyrics} />
      </Section>

      <Section
        header={<Text>存储</Text>}
        footer={<Text>在线播放缓存不会写入已下载曲库，可随时清理。</Text>}
      >
        <Picker title="位置" value={location} onChanged={handleLocation}>
          {LOCATION_OPTIONS.map((item) => (
            <Text key={item} tag={item}>
              {LOCATION_LABELS[item]}
            </Text>
          ))}
        </Picker>
        <Text>曲目记录：{trackCount}</Text>
        <Text>下载占用：{formatSize(storageSize)}</Text>
        <Text>在线缓存：{formatSize(cacheSize)}</Text>
        <Button
          title="清理"
          systemImage="trash"
          role="destructive"
          action={() => void handleCleanup()}
        />
      </Section>

      <Section
        header={<Text>关于</Text>}
        footer={<Text>基于 MeloX 构建的网易云轻量播放器</Text>}
      >
        <Text>版本 1.2.0</Text>
        <Button
          title="联系开发者"
          systemImage="paperplane"
          tint={ACCENT}
          action={() => void Safari.openURL(DEVELOPER_TELEGRAM)}
        />
        <Button
          title="致谢原项目 MeloX"
          systemImage="heart"
          action={() => void Safari.present(ORIGINAL_PROJECT)}
        />
      </Section>
    </List>
  )
}

function ProfileHeader({
  loggedIn,
  name,
  avatarUrl,
  onLogin,
}: {
  loggedIn: boolean
  name: string
  avatarUrl: string
  onLogin: () => void
}) {
  const avatar = avatarUrl ? (
    <Image
      imageUrl={avatarUrl}
      resizable
      scaleToFill
      frame={{ width: 56, height: 56 }}
      clipShape="circle"
    />
  ) : (
    <Image
      systemName="person.crop.circle.fill"
      font={52}
      foregroundStyle={loggedIn ? ACCENT : "tertiaryLabel"}
    />
  )

  return (
    <HStack
      spacing={14}
      padding={{ vertical: 6 }}
      contentShape="rect"
      onTapGesture={loggedIn ? undefined : onLogin}
    >
      {avatar}
      <VStack alignment="leading" spacing={3}>
        <Text font="headline" fontWeight="semibold">
          {loggedIn ? name || "网易云用户" : "未登录"}
        </Text>
        <Text font="subheadline" foregroundStyle="secondaryLabel">
          {loggedIn ? "已登录 · 云歌单与会员内容可用" : "点击登录网易云账号"}
        </Text>
      </VStack>
      <Spacer />
      {loggedIn ? null : (
        <Image systemName="chevron.right" font="footnote" foregroundStyle="tertiaryLabel" />
      )}
    </HStack>
  )
}

function formatSize(bytes: number): string {
  if (!bytes) return "0 B"
  const mb = bytes / (1024 * 1024)
  if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}
