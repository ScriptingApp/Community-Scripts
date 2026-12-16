import { Button, Group, HStack, Image, Spacer, Text, VStack } from "scripting"
import { useFavorite } from "../../class/favorites"
import { isVipTrack, Track } from "../../class/models"
import { ACCENT } from "../../class/theme"
import { VipBadge } from "./vip_badge"

export function TrackRow({
  track,
  subtitle,
  onPlay,
  onDownload,
  onFavorite,
  onAddToPlaylist,
  onPlayNext,
  onMore,
  onDelete,
  deleteTitle = "删除",
}: {
  track: Track
  subtitle?: string
  onPlay: () => void
  onDownload?: () => void
  onFavorite?: () => void
  onAddToPlaylist?: () => void
  onPlayNext?: () => void
  onMore?: () => void
  onDelete?: () => void
  deleteTitle?: string
}) {
  // Live favorite state so a toggle on any page updates this row's heart/label.
  const isFavorite = useFavorite(track)
  const placeholder = (
    <Image
      systemName="music.note"
      frame={{ width: 48, height: 48 }}
      foregroundStyle="secondaryLabel"
      background="secondarySystemFill"
      clipShape={{ type: "rect", cornerRadius: 8 }}
    />
  )

  // Build menu items as a real array — never put `null` inside menuItems.
  // Scripting context menus are sensitive to null children and can drop items
  // or fail to present when optional callbacks are missing.
  const menuButtons: JSX.Element[] = []
  if (onPlayNext) {
    menuButtons.push(
      <Button key="next" title="下一首播放" systemImage="text.line.first.and.arrowtriangle.forward" action={onPlayNext} />,
    )
  }
  if (onFavorite) {
    menuButtons.push(
      <Button
        key="fav"
        title={isFavorite ? "取消收藏" : "收藏"}
        systemImage={isFavorite ? "heart.slash" : "heart"}
        action={onFavorite}
      />,
    )
  }
  if (onDownload) {
    menuButtons.push(
      <Button
        key="dl"
        title={track.isDownloaded ? "重新下载" : "下载"}
        systemImage="arrow.down.circle"
        action={onDownload}
      />,
    )
  }
  if (onAddToPlaylist) {
    menuButtons.push(
      <Button key="pl" title="加入歌单" systemImage="text.badge.plus" action={onAddToPlaylist} />,
    )
  }
  if (onMore) {
    menuButtons.push(
      <Button key="more" title="更多操作" systemImage="ellipsis.circle" action={onMore} />,
    )
  }
  if (onDelete) {
    menuButtons.push(
      <Button key="del" title={deleteTitle} role="destructive" systemImage="trash" action={onDelete} />,
    )
  }

  return (
    <HStack
      spacing={12}
      padding={{ vertical: 4 }}
      onTapGesture={onPlay}
      trailingSwipeActions={
        onDelete
          ? {
              allowsFullSwipe: true,
              actions: [
                <Button
                  title={deleteTitle}
                  role="destructive"
                  systemImage="trash"
                  action={onDelete}
                />,
              ],
            }
          : undefined
      }
      contextMenu={
        menuButtons.length > 0
          ? {
              menuItems: <Group>{menuButtons}</Group>,
            }
          : undefined
      }
    >
      {track.coverUrl ? (
        <Image
          imageUrl={track.coverUrl}
          resizable={true}
          scaleToFill={true}
          frame={{ width: 48, height: 48 }}
          clipShape={{ type: "rect", cornerRadius: 8 }}
          placeholder={placeholder}
        />
      ) : (
        placeholder
      )}
      <VStack alignment="leading" spacing={2}>
        <HStack spacing={4}>
          <Text lineLimit={1}>{track.title}</Text>
          {isVipTrack(track) ? <VipBadge /> : undefined}
        </HStack>
        <Text font="caption" foregroundStyle="secondaryLabel" lineLimit={1}>
          {subtitle || `${track.artist} · ${track.album}`}
        </Text>
      </VStack>
      <Spacer />
      {track.isDownloaded ? (
        <Image systemName="arrow.down.circle.fill" foregroundStyle={ACCENT} />
      ) : undefined}
      {isFavorite ? (
        <Image systemName="heart.fill" foregroundStyle={ACCENT} />
      ) : undefined}
    </HStack>
  )
}
