import { HStack, Rectangle, Spacer, Text, VStack, ZStack } from "scripting"
import { TransportRow } from "./controls"
import { CoverView } from "./cover_view"
import { NowPlayingData } from "./types"
import { VipBadge } from "./vip_badge"

export function MediumWidget({ data }: { data: NowPlayingData | null }) {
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
        padding={{ horizontal: 16, vertical: 14 }}
        frame={{ maxWidth: Infinity, maxHeight: Infinity }}
      >
        <HStack spacing={14} frame={{ maxWidth: Infinity, alignment: "leading" }}>
          <CoverView data={data} size={88} cornerRadius={12} />

          <VStack
            alignment="leading"
            spacing={3}
            frame={{ maxWidth: Infinity, maxHeight: Infinity, alignment: "leading" }}
          >
            <Text font="caption2" fontWeight="semibold" foregroundStyle="tertiaryLabel" lineLimit={1}>
              {status}
            </Text>
            <HStack spacing={4} alignment="top" frame={{ maxWidth: Infinity, alignment: "leading" }}>
              <Text font="headline" fontWeight="semibold" foregroundStyle="white" lineLimit={2}>
                {title}
              </Text>
              {data?.is_vip ? <VipBadge /> : null}
            </HStack>
            <Text font="subheadline" foregroundStyle="secondaryLabel" lineLimit={1}>
              {artist}
            </Text>
            <Spacer />
          </VStack>
        </HStack>

        <Spacer />

        {data ? (
          <TransportRow
            canPrev={data.can_prev}
            canNext={data.can_next}
            isPlaying={playing}
            playMode={data.play_mode}
            compact
          />
        ) : null}
      </VStack>
    </ZStack>
  )
}
