import { Button, HStack, Image, Spacer, Text, VStack, ZStack, Rectangle } from "scripting"
import { TogglePlaybackIntent } from "../widget_actions"
import { CoverView } from "./cover_view"
import { NowPlayingData } from "./types"
import { VipBadge } from "./vip_badge"

/**
 * Small widget — pure black Apple Music / Kolis style.
 * Avoid React fragments in widget trees; they can drop children in Scripting.
 */
export function SmallWidget({ data }: { data: NowPlayingData | null }) {
  const hasTrack = Boolean(data && data.title && data.title !== "未在播放")
  const title = hasTrack ? data!.title : "未在播放"
  const artist = hasTrack ? data!.artist || "" : ""
  const playing = Boolean(data?.is_playing)

  return (
    <ZStack
      frame={{ maxWidth: Infinity, maxHeight: Infinity }}
      widgetBackground={{ light: "black", dark: "black" }}
    >
      <Rectangle fill="black" />

      {hasTrack ? (
        <VStack
          alignment="leading"
          spacing={0}
          padding={14}
          frame={{ maxWidth: Infinity, maxHeight: Infinity, alignment: "leading" }}
        >
          <CoverView data={data} size={54} cornerRadius={10} />

          <HStack spacing={4} padding={{ top: 10 }} frame={{ maxWidth: Infinity, alignment: "leading" }}>
            <Text
              font="subheadline"
              fontWeight="semibold"
              foregroundStyle="white"
              lineLimit={1}
            >
              {title}
            </Text>
            {data?.is_vip ? <VipBadge /> : null}
          </HStack>
          {artist ? (
            <Text font="caption" foregroundStyle="secondaryLabel" lineLimit={1} padding={{ top: 2 }}>
              {artist}
            </Text>
          ) : null}

          <Spacer />

          <HStack frame={{ maxWidth: Infinity }}>
            <Button intent={TogglePlaybackIntent(undefined)} buttonStyle="plain">
              <Image
                systemName={playing ? "pause.circle.fill" : "play.circle.fill"}
                font={30}
                foregroundStyle="white"
              />
            </Button>
            <Spacer />
          </HStack>
        </VStack>
      ) : (
        <VStack
          alignment="leading"
          spacing={0}
          padding={14}
          frame={{ maxWidth: Infinity, maxHeight: Infinity, alignment: "leading" }}
        >
          <Spacer />
          <Text font="headline" fontWeight="semibold" foregroundStyle="white" lineLimit={1}>
            未在播放
          </Text>
          <Spacer />
          <HStack frame={{ maxWidth: Infinity }}>
            <Button intent={TogglePlaybackIntent(undefined)} buttonStyle="plain">
              <Image systemName="play.circle.fill" font={30} foregroundStyle="white" />
            </Button>
            <Spacer />
          </HStack>
        </VStack>
      )}
    </ZStack>
  )
}
