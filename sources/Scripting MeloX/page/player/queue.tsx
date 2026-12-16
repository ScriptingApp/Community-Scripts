import {
  Button,
  Group,
  HStack,
  Image,
  List,
  Navigation,
  NavigationStack,
  Section,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
  VStack,
} from "scripting"
import { isVipTrack } from "../../class/models"
import {
  nextPlayMode,
  PLAY_MODE_ICONS,
  PLAY_MODE_LABELS,
} from "../../class/play_mode"
import { player } from "../../class/player"
import { usePlayerState } from "../../class/player_state"
import { ACCENT } from "../../class/theme"
import { VipBadge } from "../components/vip_badge"

export function QueueSheet() {
  const { queue, currentIndex, playMode, currentMusic } = usePlayerState()
  const dismiss = Navigation.useDismiss()

  function cyclePlayMode() {
    player.setPlayMode(nextPlayMode(playMode))
  }

  async function clearUpcoming() {
    if (queue.length === 0) return
    const ok = await Dialog.confirm({
      title: "清空队列",
      message: currentMusic ? "保留当前歌曲，清除其余待播？" : "清空全部队列？",
      confirmLabel: "清空",
      cancelLabel: "取消",
    })
    if (!ok) return
    player.clearQueue(true)
  }

  return (
    <NavigationStack>
      <List
        navigationTitle="播放队列"
        toolbar={
          <Toolbar>
            <ToolbarItem placement="topBarLeading">
              <Button action={() => dismiss()}>
                <Image systemName="xmark" />
              </Button>
            </ToolbarItem>
            <ToolbarItem placement="topBarTrailing">
              <Button title="清空" action={() => void clearUpcoming()} />
            </ToolbarItem>
          </Toolbar>
        }
      >
        <Section footer={<Text>{queue.length} 首</Text>}>
          <Button action={cyclePlayMode}>
            <HStack>
              <Image systemName={PLAY_MODE_ICONS[playMode]} foregroundStyle={ACCENT} />
              <Text foregroundStyle={ACCENT}>{PLAY_MODE_LABELS[playMode]}</Text>
              <Spacer />
            </HStack>
          </Button>
        </Section>

        <Section>
          {queue.length === 0 ? (
            <Text foregroundStyle="secondaryLabel">队列为空</Text>
          ) : (
            queue.map((music, idx) => {
              const isCurrent = idx === currentIndex
              return (
                <HStack
                  key={`${music.id}-${idx}`}
                  spacing={12}
                  onTapGesture={() => {
                    void player.playQueueIndex(idx)
                  }}
                  trailingSwipeActions={{
                    allowsFullSwipe: false,
                    actions: [
                      <Button
                        title="删除"
                        role="destructive"
                        systemImage="trash"
                        action={() => player.removeFromQueue(idx)}
                      />,
                    ],
                  }}
                  contextMenu={{
                    menuItems: (
                      <Group>
                        <Button
                          title="立即播放"
                          systemImage="play.fill"
                          action={() => {
                            void player.playQueueIndex(idx)
                          }}
                        />
                        <Button
                          title="从队列移除"
                          role="destructive"
                          systemImage="trash"
                          action={() => player.removeFromQueue(idx)}
                        />
                      </Group>
                    ),
                  }}
                >
                  <VStack alignment="leading" spacing={2}>
                    <HStack spacing={4}>
                      <Text font="headline" lineLimit={1} foregroundStyle={isCurrent ? ACCENT : "label"}>
                        {music.title}
                      </Text>
                      {isVipTrack(music) ? <VipBadge /> : null}
                    </HStack>
                    <Text font="subheadline" foregroundStyle="secondaryLabel" lineLimit={1}>
                      {music.artist}
                    </Text>
                  </VStack>
                  <Spacer />
                  {isCurrent ? <Image systemName="waveform" foregroundStyle={ACCENT} /> : null}
                </HStack>
              )
            })
          )}
        </Section>
      </List>
    </NavigationStack>
  )
}
