import {
  Button,
  List,
  Section,
  Text,
  useEffect,
  useState,
} from "scripting"
import { Track, trackFromNetease } from "../../class/models"
import { neteaseAPI } from "../../class/netease/api"
import { player } from "../../class/player"
import { settings } from "../../class/settings"
import { ACCENT } from "../../class/theme"
import { favorites } from "../../class/favorites"
import {
  addToPlaylistMenu,
  downloadTrackWithFeedback,
  enqueueTrackAsNext,
  trackQuickActions,
} from "../../class/track_actions"
import { TrackRow } from "../components/track_row"
import { LoadingView } from "../components/loading_view"

const PAGE_SIZE = 200

export function CloudDiskPage() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void load()
  }, [])

  async function load() {
    setLoading(true)
    setError(null)
    try {
      if (!settings.isLoggedIn()) {
        setError("请先登录网易云账号后查看云盘")
        setTracks([])
        return
      }
      const res = await neteaseAPI.cloudDisk(PAGE_SIZE, 0)
      setTracks(res.songs.map((s) => trackFromNetease(s)))
      setTotal(res.total)
      setHasMore(res.hasMore)
    } catch (e) {
      setError(String(e).replace(/^Error:\s*/, "").replace(/^NeteaseAPIError:\s*/, "").trim())
    } finally {
      setLoading(false)
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    try {
      const res = await neteaseAPI.cloudDisk(PAGE_SIZE, tracks.length)
      setTracks((prev) => [...prev, ...res.songs.map((s) => trackFromNetease(s))])
      setHasMore(res.hasMore)
    } catch (e) {
      await Dialog.alert({ title: "加载失败", message: String(e) })
    } finally {
      setLoadingMore(false)
    }
  }

  if (loading) {
    return <LoadingView navigationTitle="我的云盘" />
  }

  return (
    <List navigationTitle="我的云盘">
      {error ? (
        <Section>
          <Text foregroundStyle="secondaryLabel">{error}</Text>
          <Button title="重试" tint={ACCENT} action={() => void load()} />
        </Section>
      ) : (
        <Section header={<Text>{total || tracks.length} 首 · 上传到网易云的歌曲</Text>}>
          {tracks.length === 0 ? (
            <Text foregroundStyle="secondaryLabel">云盘里还没有歌曲</Text>
          ) : (
            <Button
              title="播放全部"
              systemImage="play.fill"
              tint={ACCENT}
              action={() => void player.playTracks(tracks, 0)}
            />
          )}
          {tracks.map((track) => (
            <TrackRow
              key={track.id}
              track={track}
              onPlay={() => void player.play(track)}
              onDownload={() => {
                void downloadTrackWithFeedback(track).then(() => void load())
              }}
              onFavorite={() => {
                void favorites.toggle(track)
              }}
              onAddToPlaylist={() => {
                void addToPlaylistMenu(track)
              }}
              onPlayNext={() => {
                void enqueueTrackAsNext(track)
              }}
              onMore={() => void trackQuickActions(track)}
            />
          ))}
          {hasMore ? (
            <Button
              title={loadingMore ? "加载中…" : "加载更多"}
              tint={ACCENT}
              action={() => void loadMore()}
              disabled={loadingMore}
            />
          ) : null}
        </Section>
      )}
    </List>
  )
}
