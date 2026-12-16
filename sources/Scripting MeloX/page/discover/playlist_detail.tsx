import {
  Button,
  HStack,
  Image,
  List,
  Section,
  Spacer,
  Text,
  VStack,
  ZStack,
  useEffect,
  useState,
} from "scripting"
import { Track, trackFromNetease } from "../../class/models"
import { formatPlayCount, shuffle } from "../../class/format"
import { neteaseAPI } from "../../class/netease/api"
import { NeteasePlaylist } from "../../class/netease/types"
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

export function PlaylistDetailPage({
  playlistId,
  title,
}: {
  playlistId: number
  title?: string
}) {
  const [playlist, setPlaylist] = useState<NeteasePlaylist | null>(null)
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [descExpanded, setDescExpanded] = useState(false)
  const [subscribed, setSubscribed] = useState<boolean | null>(null)
  const [subBusy, setSubBusy] = useState(false)
  const isOwnPlaylist =
    playlist?.creatorId != null && playlist.creatorId === settings.getProfile()?.userId

  useEffect(() => {
    void load()
  }, [playlistId])

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const detail = await neteaseAPI.playlistDetail(playlistId, 200)
      setPlaylist(detail.playlist)
      setTracks(detail.tracks.map((s) => trackFromNetease(s)))
      if (typeof detail.playlist.subscribed === "boolean") {
        setSubscribed(detail.playlist.subscribed)
      }
    } catch (e) {
      setError(String(e))
    } finally {
      setLoading(false)
    }
  }

  async function toggleSubscribe() {
    if (!settings.isLoggedIn()) {
      await Dialog.alert({ title: "未登录", message: "请先登录网易云账号" })
      return
    }
    const next = !(subscribed ?? false)
    setSubBusy(true)
    try {
      await neteaseAPI.subscribePlaylist(playlistId, next)
      setSubscribed(next)
    } catch (e) {
      await Dialog.alert({
        title: next ? "收藏失败" : "取消收藏失败",
        message: String(e).replace(/^Error:\s*/, "").replace(/^NeteaseAPIError:\s*/, "").trim(),
      })
    } finally {
      setSubBusy(false)
    }
  }

  if (loading) {
    return <LoadingView />
  }

  return (
    <List
      navigationTitle={playlist?.name || title || "歌单"}
      listStyle="plain"
    >
      {error ? (
        <Section>
          <Text foregroundStyle={ACCENT}>{error}</Text>
          <Button title="重试" tint={ACCENT} action={() => void load()} />
        </Section>
      ) : null}

      {/* ── Header: cover + title + meta ── */}
      <HStack
        spacing={14}
        alignment="top"
        padding={{ top: 8, bottom: 4 }}
        listRowInsets={{ top: 8, bottom: 8, leading: 16, trailing: 16 }}
        listRowSeparator="hidden"
      >
        <PlaylistCover imageUrl={playlist?.coverUrl} size={92} />
        <VStack alignment="leading" spacing={6}>
          <Text
            font="headline"
            fontWeight="bold"
            lineLimit={2}
          >
            {playlist?.name || title || "歌单"}
          </Text>
          {playlist?.creator ? (
            <Text font="subheadline" foregroundStyle="secondaryLabel" lineLimit={1}>
              {playlist.creator}
            </Text>
          ) : null}
          <HStack spacing={10}>
            <MetaLabel
              systemImage="music.note.list"
              title={`${playlist?.trackCount ?? tracks.length} 首`}
            />
            {playlist?.playCount ? (
              <MetaLabel
                systemImage="play.circle"
                title={formatPlayCount(playlist.playCount)}
              />
            ) : null}
          </HStack>
        </VStack>
        <Spacer />
      </HStack>

      {/* ── Play actions ── */}
      {tracks.length > 0 ? (
        <HStack
          spacing={12}
          listRowInsets={{ top: 4, bottom: 12, leading: 16, trailing: 16 }}
          listRowSeparator="hidden"
        >
          <ActionPill
            systemImage="play.fill"
            title="播放"
            filled
            action={() => void player.playTracks(tracks, 0, playlistId)}
          />
          <ActionPill
            systemImage="shuffle"
            title="随机播放"
            action={() => void player.playTracks(shuffle(tracks), 0, playlistId)}
          />
          {settings.isLoggedIn() && !isOwnPlaylist ? (
            <ActionPill
              systemImage={subscribed ? "heart.fill" : "heart"}
              title={subscribed ? "已收藏" : "收藏"}
              action={() => void toggleSubscribe()}
              disabled={subBusy}
            />
          ) : null}
        </HStack>
      ) : null}

      {/* ── Collapsible description card ── */}
      {playlist?.description ? (
        <VStack
          alignment="leading"
          spacing={8}
          padding={14}
          background={{ style: "secondarySystemGroupedBackground", shape: { type: "rect", cornerRadius: 16, style: "continuous" } }}
          clipShape={{ type: "rect", cornerRadius: 16 }}
          listRowInsets={{ top: 0, bottom: 12, leading: 16, trailing: 16 }}
          listRowSeparator="hidden"
          onTapGesture={() => setDescExpanded((v) => !v)}
        >
          <HStack spacing={6}>
            <Image systemName="text.alignleft" font={13} foregroundStyle={ACCENT} />
            <Text font="footnote" fontWeight="semibold" foregroundStyle="secondaryLabel">
              歌单简介
            </Text>
            <Spacer />
            <Image
              systemName="chevron.down"
              font={12}
              fontWeight="semibold"
              foregroundStyle="tertiaryLabel"
              rotationEffect={descExpanded ? 180 : 0}
              animation={{ animation: Animation.smooth({ duration: 0.25 }), value: descExpanded }}
            />
          </HStack>
          <Text
            font="subheadline"
            foregroundStyle="label"
            lineSpacing={5}
            lineLimit={descExpanded ? undefined : 2}
          >
            {playlist.description}
          </Text>
          <Text font="caption" foregroundStyle={ACCENT}>
            {descExpanded ? "收起" : "展开全部"}
          </Text>
        </VStack>
      ) : null}

      {/* ── Tracks ── */}
      <Section>
        {tracks.length === 0 ? (
          <Text foregroundStyle="secondaryLabel">暂无歌曲</Text>
        ) : null}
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

// ─── Helpers ───

function PlaylistCover({ imageUrl, size }: { imageUrl?: string; size: number }) {
  const placeholder = (
    <ZStack
      frame={{ width: size, height: size }}
      clipShape={{ type: "rect", cornerRadius: 12 }}
      background="secondarySystemFill"
    >
      <Image systemName="music.note.list" font={size * 0.28} foregroundStyle="tertiaryLabel" />
    </ZStack>
  )
  if (!imageUrl) return placeholder
  return (
    <Image
      imageUrl={imageUrl}
      resizable
      scaleToFill
      frame={{ width: size, height: size }}
      clipShape={{ type: "rect", cornerRadius: 12 }}
      shadow={{ color: "rgba(0,0,0,0.18)", radius: 8, y: 3 }}
      placeholder={placeholder}
    />
  )
}

function MetaLabel({ systemImage, title }: { systemImage: string; title: string }) {
  return (
    <HStack spacing={3}>
      <Image systemName={systemImage} font={11} foregroundStyle="tertiaryLabel" />
      <Text font="caption" foregroundStyle="tertiaryLabel">
        {title}
      </Text>
    </HStack>
  )
}

function ActionPill({
  systemImage,
  title,
  filled,
  action,
  disabled,
}: {
  systemImage: string
  title: string
  filled?: boolean
  action: () => void
  disabled?: boolean
}) {
  return (
    <HStack
      spacing={6}
      frame={{ maxWidth: "infinity" }}
      padding={{ vertical: 10 }}
      opacity={disabled ? 0.5 : 1}
      background={
        filled
          ? { style: ACCENT, shape: { type: "rect", cornerRadius: 12, style: "continuous" } }
          : { style: "secondarySystemFill", shape: { type: "rect", cornerRadius: 12, style: "continuous" } }
      }
      clipShape={{ type: "rect", cornerRadius: 12 }}
      onTapGesture={() => {
        if (!disabled) action()
      }}
    >
      <Image
        systemName={systemImage}
        font={14}
        fontWeight="semibold"
        foregroundStyle={filled ? "white" : ACCENT}
      />
      <Text
        font="subheadline"
        fontWeight="semibold"
        foregroundStyle={filled ? "white" : ACCENT}
      >
        {title}
      </Text>
    </HStack>
  )
}
