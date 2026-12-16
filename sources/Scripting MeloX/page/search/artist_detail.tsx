import {
  Button,
  HStack,
  Image,
  List,
  NavigationLink,
  Section,
  Text,
  VStack,
  useEffect,
  useState,
} from "scripting"
import { Track, trackFromNetease } from "../../class/models"
import { neteaseAPI } from "../../class/netease/api"
import { NeteaseAlbum, NeteaseArtist } from "../../class/netease/types"
import { player } from "../../class/player"
import { ACCENT } from "../../class/theme"
import { favorites } from "../../class/favorites"
import {
  addToPlaylistMenu,
  downloadTrackWithFeedback,
  enqueueTrackAsNext,
  trackQuickActions,
} from "../../class/track_actions"
import { AlbumDetailPage } from "../discover/album_detail"
import { TrackRow } from "../components/track_row"
import { LoadingView } from "../components/loading_view"

export function ArtistDetailPage({
  artistId,
  title,
}: {
  artistId: number
  title?: string
}) {
  const [artist, setArtist] = useState<NeteaseArtist | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [albums, setAlbums] = useState<NeteaseAlbum[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void load()
  }, [artistId])

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const detail = await neteaseAPI.artistDetail(artistId)
      setArtist(detail.artist)
      setTracks(detail.songs.map((s) => trackFromNetease(s)))
      setAlbums(detail.albums)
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
    <List navigationTitle={artist?.name || title || "艺人"}>
      {error ? (
        <Section>
          <Text foregroundStyle={ACCENT}>{error}</Text>
          <Button title="重试" tint={ACCENT} action={() => void load()} />
        </Section>
      ) : null}

      <Section header={<Text>热门歌曲</Text>}>
        {tracks.length > 0 ? (
          <Button
            title="播放全部"
            systemImage="play.fill"
            tint={ACCENT}
            action={() => void player.playTracks(tracks, 0)}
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

      {albums.length > 0 ? (
        <Section header={<Text>专辑</Text>}>
          {albums.map((album) => (
            <NavigationLink
              key={`album-${album.id}`}
              destination={<AlbumDetailPage albumId={album.id} title={album.name} />}
            >
              <HStack spacing={12}>
                {album.coverUrl ? (
                  <Image
                    imageUrl={album.coverUrl}
                    resizable={true}
                    scaleToFill={true}
                    frame={{ width: 48, height: 48 }}
                    clipShape={{ type: "rect", cornerRadius: 8 }}
                  />
                ) : (
                  <Image
                    systemName="opticaldisc"
                    frame={{ width: 48, height: 48 }}
                    foregroundStyle="secondaryLabel"
                    background="secondarySystemFill"
                    clipShape={{ type: "rect", cornerRadius: 8 }}
                  />
                )}
                <VStack alignment="leading" spacing={2}>
                  <Text lineLimit={1}>{album.name}</Text>
                  <Text font="caption" foregroundStyle="secondaryLabel">
                    {album.artist}
                  </Text>
                </VStack>
              </HStack>
            </NavigationLink>
          ))}
        </Section>
      ) : null}
    </List>
  )
}
