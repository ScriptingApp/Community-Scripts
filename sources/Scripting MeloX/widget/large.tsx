import { HStack, Rectangle, Spacer, Text, VStack, ZStack } from "scripting"
import { TransportRow } from "./controls"
import { CoverView } from "./cover_view"
import { NowPlayingData } from "./types"
import { VipBadge } from "./vip_badge"

export function LargeWidget({ data }: { data: NowPlayingData | null }) {
  const title = data?.title ?? "未在播放"
  const artist = data?.artist ?? "打开 MeloX 开始听歌"
  const playing = Boolean(data?.is_playing)
  const status = !data ? "MeloX" : playing ? "正在播放" : "已暂停"

  return (
    <ZStack
      frame={{ maxWidth: Infinity, maxHeight: Infinity }}
      widgetBackground={{ light: "black", dark: "black" }}
    >
      <Rectangle fill="black" />
      <VStack
        spacing={0}
        padding={18}
        frame={{ maxWidth: Infinity, maxHeight: Infinity, alignment: "center" }}
      >
        <CoverView data={data} size={176} cornerRadius={18} />

        <VStack alignment="center" spacing={4} padding={{ top: 16 }}>
          <Text font="caption2" fontWeight="semibold" foregroundStyle="tertiaryLabel">
            {status}
          </Text>
          <HStack spacing={5} frame={{ maxWidth: Infinity, alignment: "center" }}>
            <Text font="title3" fontWeight="bold" foregroundStyle="white" lineLimit={1}>
              {title}
            </Text>
            {data?.is_vip ? <VipBadge /> : null}
          </HStack>
          <Text font="subheadline" foregroundStyle="secondaryLabel" lineLimit={1}>
            {artist}
          </Text>
          {data?.album ? (
            <Text font="caption" foregroundStyle="tertiaryLabel" lineLimit={1}>
              {data.album}
            </Text>
          ) : null}
        </VStack>

        <Spacer />

        {data ? (
          <TransportRow
            canPrev={data.can_prev}
            canNext={data.can_next}
            isPlaying={playing}
            playMode={data.play_mode}
          />
        ) : null}
      </VStack>
    </ZStack>
  )
}
