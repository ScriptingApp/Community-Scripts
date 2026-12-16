import {
  Button,
  HStack,
  Image,
  List,
  NavigationLink,
  ProgressView,
  Section,
  Text,
  VStack,
  useEffect,
  useRef,
  useState,
} from "scripting"
import { authStore } from "../../class/auth_store"
import { database } from "../../class/database"
import { PlaylistLocal } from "../../class/models"
import { neteaseAPI } from "../../class/netease/api"
import { promptReloginIfNeeded } from "../../class/netease/auth"
import { NeteasePlaylist } from "../../class/netease/types"
import { settings } from "../../class/settings"
import { ACCENT } from "../../class/theme"
import { PlaylistDetailPage as CloudPlaylistDetailPage } from "../discover/playlist_detail"
import { LocalPlaylistDetailPage } from "./playlist_detail"

export function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<PlaylistLocal[]>([])
  const [cloudPlaylists, setCloudPlaylists] = useState<NeteasePlaylist[]>([])
  const [cloudError, setCloudError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const reloadRequest = useRef(0)

  useEffect(() => {
    void reload().catch((error) => console.error(error))
    return () => {
      reloadRequest.current++
    }
  }, [])

  async function reload() {
    const request = ++reloadRequest.current
    const authBaseline = await authStore.snapshot()
    if (request !== reloadRequest.current) return
    setLoading(true)
    setCloudError(null)
    try {
      const local = await database.getPlaylists()
      if (request !== reloadRequest.current) return
      setPlaylists(local)
      if (!settings.isLoggedIn()) {
        setCloudPlaylists([])
        setCloudError("未登录")
      } else {
        try {
          const profile = settings.getProfile()
          let userId = profile?.userId
          if (!userId) {
            const p = await neteaseAPI.accountProfile()
            if (request !== reloadRequest.current) return
            userId = p.userId
          }
          const cloud = await neteaseAPI.userPlaylists(userId)
          const currentAuth = await authStore.snapshot()
          if (request !== reloadRequest.current || currentAuth.token !== authBaseline.token) return
          setCloudPlaylists(cloud)
        } catch (e) {
          const currentAuth = await authStore.snapshot()
          if (
            request !== reloadRequest.current ||
            currentAuth.token !== authBaseline.token
          ) return
          setCloudPlaylists([])
          setCloudError(String(e))
          await promptReloginIfNeeded(e, "云歌单同步失败，登录可能已过期。")
        }
      }
    } catch (e) {
      console.error(e)
    } finally {
      if (request === reloadRequest.current) setLoading(false)
    }
  }

  async function createPlaylist() {
    const name = await Dialog.prompt({ title: "新建本地歌单", placeholder: "歌单名称" })
    if (!name?.trim()) return
    await database.createPlaylist(name.trim())
    await reload()
  }

  return (
    <List
      navigationTitle="播放列表"
      toolbar={{
        topBarTrailing: [
          <Button
            title="新建"
            systemImage="plus"
            action={() => void createPlaylist()}
          />,
        ],
      }}
    >
      {loading ? (
        <Section>
          <HStack spacing={8}>
            <ProgressView />
            <Text foregroundStyle="secondaryLabel">加载中…</Text>
          </HStack>
        </Section>
      ) : null}

      <Section header={<Text>本地歌单</Text>}>
        {playlists.length === 0 ? (
          <Text foregroundStyle="secondaryLabel">还没有本地歌单</Text>
        ) : (
          playlists.map((pl) => (
            <NavigationLink
              key={pl.id}
              destination={<LocalPlaylistDetailPage playlistId={pl.id} title={pl.name} />}
            >
              <HStack spacing={12}>
                <Image
                  systemName="music.note.list"
                  frame={{ width: 44, height: 44 }}
                  foregroundStyle={ACCENT}
                  background="secondarySystemFill"
                  clipShape={{ type: "rect", cornerRadius: 8 }}
                />
                <VStack alignment="leading" spacing={2}>
                  <Text>{pl.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {pl.musicCount} 首
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))
        )}
      </Section>

      <Section header={<Text>网易云歌单</Text>}>
        {!settings.isLoggedIn() || cloudError === "未登录" ? (
          <>
            <Text foregroundStyle="secondaryLabel">登录后可同步云端歌单</Text>
            <Button
              title="去登录"
              systemImage="person.crop.circle.badge.plus"
              action={() => {
                void promptReloginIfNeeded(undefined, "登录后可同步网易云歌单。", {
                  force: true,
                }).then((ok) => {
                  if (ok) void reload().catch((error) => console.error(error))
                }).catch((error) => console.error(error))
              }}
            />
          </>
        ) : cloudError ? (
          <>
            <Text foregroundStyle="secondaryLabel">同步失败：{cloudError}</Text>
            <Button
              title="重新登录并同步"
              action={() => {
                void promptReloginIfNeeded(cloudError, "云歌单同步失败，登录可能已过期。")
                  .then((ok) => {
                    if (ok) void reload().catch((error) => console.error(error))
                  })
                  .catch((error) => console.error(error))
              }}
            />
          </>
        ) : cloudPlaylists.length === 0 ? (
          <Text foregroundStyle="secondaryLabel">暂无云端歌单</Text>
        ) : (
          cloudPlaylists.map((pl) => (
            <NavigationLink
              key={`cloud-${pl.id}`}
              destination={<CloudPlaylistDetailPage playlistId={pl.id} title={pl.name} />}
            >
              <HStack spacing={12}>
                {pl.coverUrl ? (
                  <Image
                    imageUrl={pl.coverUrl}
                    resizable={true}
                    scaleToFill={true}
                    frame={{ width: 48, height: 48 }}
                    clipShape={{ type: "rect", cornerRadius: 8 }}
                  />
                ) : (
                  <Image
                    systemName="music.note.list"
                    frame={{ width: 48, height: 48 }}
                    foregroundStyle="secondaryLabel"
                    background="secondarySystemFill"
                    clipShape={{ type: "rect", cornerRadius: 8 }}
                  />
                )}
                <VStack alignment="leading" spacing={2}>
                  <Text lineLimit={1}>{pl.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {pl.trackCount ? `${pl.trackCount} 首` : "歌单"}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))
        )}
      </Section>
    </List>
  )
}
