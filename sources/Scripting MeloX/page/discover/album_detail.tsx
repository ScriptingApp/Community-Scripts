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
import { NeteaseAlbum } from "../../class/netease/types"
import { player } from "../../class/player"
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

export function AlbumDetailPage({
  albumId,
  title,
}: {
  albumId: number
  title?: string
}) {
  const [album, setAlbum] = useState<NeteaseAlbum | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void load()
  }, [albumId])

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const detail = await neteaseAPI.albumDetailSafe(albumId)
      setAlbum(detail.album)
      setTracks(detail.songs.map((s) => trackFromNetease(s)))
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingView />
  }

  return (
    <List navigationTitle={album?.name || title || "专辑"}>
      {error ? (
        <Section>
          <Text foregroundStyle={ACCENT}>{error}</Text>
          <Button title="重试" tint={ACCENT} action={() => void load()} />
        </Section>
      ) : null}
      <Section header={<Text>{album ? `${album.artist} · ${tracks.length} 首` : ""}</Text>}>
        {tracks.length > 0 ? (
          <Button
            title="播放全部"
            systemImage="play.fill"
            tint={ACCENT}
            action={() => void player.playTracks(tracks, 0, albumId)}
          />
        ) : (
          <Text foregroundStyle="secondaryLabel">暂无歌曲</Text>
        )}
        {tracks.map((track) => (
          <TrackRow
            key={track.id}
            track={track}
            onPlay={() => void player.play(track)}
            onDownload={() => {
              void downloadTrackWithFeedback(track)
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
      </Section>
    </List>
  )
}
