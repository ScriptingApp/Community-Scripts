import { Button, Group, HStack, Image, Spacer, Text, VStack, useState } from "scripting"
import { personalFM, RoamingMode } from "../../class/personal_fm"
import { neteaseAPI } from "../../class/netease/api"
import { settings } from "../../class/settings"
import { ACCENT, SurfacePalette } from "../../class/theme"

/**
 * Entry points for the two personalized endless modes.
 *
 * Personal FM needs nothing but a login. Heart mode has to be seeded from a
 * liked song inside the user's own "我喜欢的音乐" playlist, so it resolves that
 * playlist and a random favorite first.
 */
export function IntelligenceRow({ colors }: { colors: SurfacePalette }) {
  const [busy, setBusy] = useState<"roaming" | "heart" | null>(null)

  async function startRoaming(mode: RoamingMode) {
    if (busy) return
    setBusy("roaming")
    try {
      const count = await personalFM.start(mode)
      await Dialog.alert({
        title: mode === "familiar" ? "熟悉漫游" : "私人漫游",
        message: `已载入 ${count} 首推荐歌曲`,
      })
    } catch (error) {
      await Dialog.alert({ title: "无法开始漫游", message: String(error) })
    } finally {
      setBusy(null)
    }
  }

  async function startHeartMode() {
    if (busy) return
    setBusy("heart")
    try {
      const profile = settings.getProfile()
      if (!profile?.userId) throw new Error("请先登录")

      // The user's "我喜欢的音乐" is always the first playlist they own.
      const playlists = await neteaseAPI.createdPlaylists(profile.userId)
      const liked = playlists[0]
      if (!liked) throw new Error("没有找到「我喜欢的音乐」歌单")

      // Seed from a random favorite so repeated launches do not produce the
      // same mix every time.
      const likedIds = await neteaseAPI.likedSongIDs(profile.userId)
      if (likedIds.length === 0) throw new Error("请先收藏一些歌曲")
      const seed = likedIds[Math.floor(Math.random() * likedIds.length)]

      const count = await personalFM.startHeartMode(liked.id, seed)
      await Dialog.alert({ title: "心动模式", message: `已载入 ${count} 首歌曲` })
    } catch (error) {
      await Dialog.alert({ title: "无法开始心动模式", message: String(error) })
    } finally {
      setBusy(null)
    }
  }

  return (
    <HStack spacing={10} frame={{ maxWidth: "infinity" }}>
      <ModeCard
        colors={colors}
        systemImage="dot.radiowaves.left.and.right"
        title="私人漫游"
        subtitle={busy === "roaming" ? "载入中…" : "无限推荐电台"}
        disabled={busy != null}
        action={() => void startRoaming("explore")}
        longPressAction={() => void startRoaming("familiar")}
      />
      <ModeCard
        colors={colors}
        systemImage="heart.fill"
        title="心动模式"
        subtitle={busy === "heart" ? "载入中…" : "基于收藏推荐"}
        disabled={busy != null}
        action={() => void startHeartMode()}
      />
    </HStack>
  )
}

function ModeCard({
  colors: c,
  systemImage,
  title,
  subtitle,
  disabled,
  action,
  longPressAction,
}: {
  colors: SurfacePalette
  systemImage: string
  title: string
  subtitle: string
  disabled: boolean
  action: () => void
  longPressAction?: () => void
}) {
  return (
    <Button
      buttonStyle="plain"
      disabled={disabled}
      action={action}
      contextMenu={
        longPressAction
          ? {
              menuItems: (
                <Group>
                  <Button
                    title="探索新歌"
                    systemImage="sparkles"
                    action={action}
                  />
                  <Button
                    title="熟悉的歌"
                    systemImage="clock.arrow.circlepath"
                    action={longPressAction}
                  />
                </Group>
              ),
            }
          : undefined
      }
    >
      <HStack
        spacing={10}
        padding={{ horizontal: 14, vertical: 12 }}
        background={c.chip}
        clipShape={{ type: "rect", cornerRadius: 14 }}
        frame={{ maxWidth: "infinity" }}
      >
        <Image systemName={systemImage} font={17} foregroundStyle={ACCENT} />
        <VStack alignment="leading" spacing={2}>
          <Text font="subheadline" fontWeight="semibold" foregroundStyle={c.text} lineLimit={1}>
            {title}
          </Text>
          <Text font="caption2" foregroundStyle={c.textDim} lineLimit={1}>
            {subtitle}
          </Text>
        </VStack>
        <Spacer />
      </HStack>
    </Button>
  )
}
