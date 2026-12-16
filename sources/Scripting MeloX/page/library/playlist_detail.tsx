import {
  Button,
  List,
  Section,
  Text,
  useEffect,
  useState,
} from "scripting"
import { database } from "../../class/database"
import { favorites } from "../../class/favorites"
import { Track } from "../../class/models"
import { player } from "../../class/player"
import { ACCENT } from "../../class/theme"
import {
  addToPlaylistMenu,
  downloadTrackWithFeedback,
  enqueueTrackAsNext,
  trackQuickActions,
} from "../../class/track_actions"
import { TrackRow } from "../components/track_row"
import { LoadingView } from "../components/loading_view"

export function LocalPlaylistDetailPage({
  playlistId,
  title,
}: {
  playlistId: string
  title?: string
}) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void load()
  }, [playlistId])

  async function load() {
    setLoading(true)
    try {
      setTracks(await database.getPlaylistTracks(playlistId))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingView />
  }

  return (
    <List navigationTitle={title || "本地歌单"}>
      <Section header={<Text>{tracks.length} 首</Text>}>
        {tracks.length > 0 ? (
          <Button
            title="播放全部"
            systemImage="play.fill"
            tint={ACCENT}
            action={() => void player.playTracks(tracks, 0)}
          />
        ) : (
          <Text foregroundStyle="secondaryLabel">歌单为空</Text>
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
            deleteTitle="移除"
            onDelete={() => {
              void (async () => {
                await database.removeFromPlaylist(playlistId, track.id)
                await load()
              })()
            }}
          />
        ))}
      </Section>
    </List>
  )
}
