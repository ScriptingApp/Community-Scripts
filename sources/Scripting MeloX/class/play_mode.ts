import { PlayMode } from "./player"

export const PLAY_MODE_ORDER: PlayMode[] = [
  "sequential",
  "repeat-all",
  "repeat-one",
  "shuffle",
]

export const PLAY_MODE_ICONS: Record<PlayMode, string> = {
  sequential: "arrow.right",
  "repeat-all": "repeat",
  "repeat-one": "repeat.1",
  shuffle: "shuffle",
}

export const PLAY_MODE_LABELS: Record<PlayMode, string> = {
  sequential: "顺序播放",
  "repeat-all": "列表循环",
  "repeat-one": "单曲循环",
  shuffle: "随机播放",
}

export function nextPlayMode(mode: PlayMode): PlayMode {
  const idx = PLAY_MODE_ORDER.indexOf(mode)
  return PLAY_MODE_ORDER[(idx + 1) % PLAY_MODE_ORDER.length]
}

export function playModeIcon(mode: PlayMode): string {
  return PLAY_MODE_ICONS[mode] ?? PLAY_MODE_ICONS.sequential
}
