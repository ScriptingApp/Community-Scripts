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

export type TrackListKind = "recent" | "all" | "downloaded" | "favorites"

const TITLES: Record<TrackListKind, string> = {
  recent: "最近播放",
  all: "全部歌曲",
  downloaded: "已下载",
  favorites: "收藏",
}

const EMPTY_HINTS: Record<TrackListKind, string> = {
  recent: "还没有播放记录，先去听几首歌吧",
  all: "资料库还没有歌曲",
  downloaded: "还没有下载任何歌曲",
  favorites: "还没有收藏的歌曲",
}

async function fetchTracks(kind: TrackListKind): Promise<Track[]> {
  switch (kind) {
    case "recent":
      return database.getRecentTracks(80)
    case "all":
      return database.getAllTracks()
    case "downloaded":
      return database.getDownloaded()
    case "favorites":
      return database.getFavorites()
  }
}

export function LibraryTrackListPage({ kind }: { kind: TrackListKind }) {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void load()
  }, [kind])

  async function load() {
    setLoading(true)
    try {
      setTracks(await fetchTracks(kind))
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingView navigationTitle={TITLES[kind]} />
  }

  return (
    <List navigationTitle={TITLES[kind]}>
      <Section header={<Text>{tracks.length} 首</Text>}>
        {tracks.length === 0 ? (
          <Text foregroundStyle="secondaryLabel">{EMPTY_HINTS[kind]}</Text>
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
              void favorites.toggle(track).then(() => void load())
            }}
            onAddToPlaylist={() => {
              void addToPlaylistMenu(track).then(() => void load())
            }}
            onPlayNext={() => {
              void enqueueTrackAsNext(track)
            }}
            onMore={() =>
              void trackQuickActions(track, {
                allowDelete: true,
                onChanged: () => load(),
              })
            }
          />
        ))}
      </Section>
    </List>
  )
}
