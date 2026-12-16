import {
  Button,
  HStack,
  Image,
  ImageRenderer,
  List,
  NavigationStack,
  Path,
  Section,
  Spacer,
  Text,
  VStack,
  useState,
} from "scripting"
import { LyricLine } from "../../class/netease/types"

const CARD_WIDTH = 340
const ACCENT = "rgba(255,255,255,0.92)"

/**
 * The card is rendered off-screen by ImageRenderer, so it must be a pure,
 * self-contained view: no player state, no timers, no async image loading that
 * could still be in flight when the snapshot is taken.
 */
export function LyricShareCard({
  lines,
  title,
  artist,
}: {
  lines: LyricLine[]
  title: string
  artist: string
}) {
  return (
    <VStack
      alignment="leading"
      spacing={0}
      frame={{ width: CARD_WIDTH }}
      padding={{ horizontal: 26, top: 30, bottom: 24 }}
      background="rgb(18,18,20)"
    >
      <VStack alignment="leading" spacing={14} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        {lines.map((line, index) => (
          <VStack
            key={`share-${line.startMs}-${index}`}
            alignment="leading"
            spacing={4}
            frame={{ maxWidth: "infinity", alignment: "leading" }}
          >
            <Text
              font={line.isBackground ? 16 : 21}
              bold={!line.isBackground}
              foregroundStyle={line.isBackground ? "rgba(255,255,255,0.62)" : ACCENT}
              multilineTextAlignment="leading"
              frame={{ maxWidth: "infinity", alignment: "leading" }}
            >
              {line.text}
            </Text>
            {line.translation ? (
              <Text
                font={13}
                foregroundStyle="rgba(255,255,255,0.45)"
                multilineTextAlignment="leading"
                frame={{ maxWidth: "infinity", alignment: "leading" }}
              >
                {line.translation}
              </Text>
            ) : null}
          </VStack>
        ))}
      </VStack>
      <VStack frame={{ height: 26 }} />
      <HStack spacing={10} frame={{ maxWidth: "infinity", alignment: "leading" }}>
        <VStack alignment="leading" spacing={2}>
          <Text font={13} bold={true} foregroundStyle="rgba(255,255,255,0.8)" lineLimit={1}>
            {title}
          </Text>
          <Text font={11} foregroundStyle="rgba(255,255,255,0.42)" lineLimit={1}>
            {artist}
          </Text>
        </VStack>
        <Spacer />
        <Image systemName="music.note" font={15} foregroundStyle="rgba(255,255,255,0.35)" />
      </HStack>
    </VStack>
  )
}

/**
 * Render the card to a PNG in the temporary directory and hand it to the system
 * share sheet. Returns false when rendering or sharing fails so the caller can
 * surface an error instead of silently doing nothing.
 */
export async function shareLyricCard(options: {
  lines: LyricLine[]
  title: string
  artist: string
}): Promise<boolean> {
  if (options.lines.length === 0) return false
  const filePath = Path.join(FileManager.temporaryDirectory, `melox-lyrics-${Date.now()}.png`)
  try {
    const data = await ImageRenderer.toPNGData(
      <LyricShareCard lines={options.lines} title={options.title} artist={options.artist} />,
      { opaque: true, scale: 3 },
    )
    await FileManager.writeAsData(filePath, data)
    return await ShareSheet.present([filePath])
  } catch {
    return false
  } finally {
    // The share sheet copies the payload, so the scratch file can go either way;
    // removing it keeps the temporary directory from accumulating cards.
    try {
      if (await FileManager.exists(filePath)) await FileManager.remove(filePath)
    } catch {
      // best-effort
    }
  }
}

/** Maximum number of lines a single card stays readable with. */
const MAX_SELECTION = 8

/**
 * Multi-select sheet. Selection is contiguous-friendly but not enforced: users
 * often want to skip a filler line, so any subset is allowed, and the card
 * renders them in timeline order regardless of tap order.
 */
export function LyricSelectionSheet({
  lyrics,
  title,
  artist,
  initialStartMs,
  onDismiss,
}: {
  lyrics: LyricLine[]
  title: string
  artist: string
  initialStartMs?: number
  onDismiss: () => void
}) {
  const selectable = lyrics.filter((line) => line.kind === "lyric" && !!line.text.trim())
  const [selected, setSelected] = useState<number[]>(() =>
    initialStartMs != null && selectable.some((line) => line.startMs === initialStartMs)
      ? [initialStartMs]
      : [],
  )
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")

  const toggle = (startMs: number) => {
    setSelected((previous) => {
      if (previous.includes(startMs)) return previous.filter((value) => value !== startMs)
      if (previous.length >= MAX_SELECTION) {
        setMessage(`最多选择 ${MAX_SELECTION} 行`)
        return previous
      }
      setMessage("")
      return [...previous, startMs]
    })
  }

  const share = async () => {
    if (busy || selected.length === 0) return
    setBusy(true)
    setMessage("")
    const chosen = selectable.filter((line) => selected.includes(line.startMs))
    const ok = await shareLyricCard({ lines: chosen, title, artist })
    setBusy(false)
    if (ok) onDismiss()
    else setMessage("生成分享卡片失败")
  }

  return (
    <NavigationStack>
      <List
        navigationTitle="选择歌词"
        navigationBarTitleDisplayMode="inline"
        toolbar={{
          cancellationAction: <Button title="取消" action={onDismiss} />,
          confirmationAction: (
            <Button
              title={busy ? "生成中" : "分享"}
              disabled={busy || selected.length === 0}
              action={share}
            />
          ),
        }}
      >
        {message ? (
          <Section>
            <Text font="footnote" foregroundStyle="systemRed">
              {message}
            </Text>
          </Section>
        ) : null}
        <Section
          footer={
            <Text font="footnote">
              {`已选 ${selected.length}/${MAX_SELECTION} 行，卡片按歌词顺序排列。`}
            </Text>
          }
        >
          {selectable.map((line, index) => {
            const checked = selected.includes(line.startMs)
            return (
              <Button
                key={`pick-${line.startMs}-${index}`}
                action={() => toggle(line.startMs)}
              >
                <HStack spacing={10}>
                  <Image
                    systemName={checked ? "checkmark.circle.fill" : "circle"}
                    foregroundStyle={checked ? "systemBlue" : "tertiaryLabel"}
                  />
                  <VStack alignment="leading" spacing={2}>
                    <Text font={15} foregroundStyle="label">
                      {line.isBackground ? `(${line.text})` : line.text}
                    </Text>
                    {line.translation ? (
                      <Text font={12} foregroundStyle="secondaryLabel">
                        {line.translation}
                      </Text>
                    ) : null}
                  </VStack>
                  <Spacer />
                </HStack>
              </Button>
            )
          })}
        </Section>
      </List>
    </NavigationStack>
  )
}
