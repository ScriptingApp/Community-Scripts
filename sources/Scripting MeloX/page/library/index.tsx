import {
  Button,
  Color,
  HStack,
  Image,
  List,
  NavigationLink,
  Script,
  Section,
  Text,
} from "scripting"
import { ACCENT } from "../../class/theme"
import { CloudDiskPage } from "./cloud_disk"
import { PlaylistsPage } from "./playlists"
import { LibraryTrackListPage, TrackListKind } from "./track_list"

type Entry = {
  key: string
  label: string
  systemName: string
  color: Color
  destination: JSX.Element
}

const ENTRIES: Entry[] = [
  {
    key: "playlists",
    label: "播放列表",
    systemName: "music.note.list",
    color: ACCENT,
    destination: <PlaylistsPage />,
  },
  {
    key: "cloud",
    label: "我的云盘",
    systemName: "externaldrive.badge.icloud",
    color: ACCENT,
    destination: <CloudDiskPage />,
  },
  {
    key: "recent",
    label: "最近播放",
    systemName: "clock",
    color: ACCENT,
    destination: <LibraryTrackListPage kind={"recent" as TrackListKind} />,
  },
  {
    key: "favorites",
    label: "收藏",
    systemName: "heart",
    color: ACCENT,
    destination: <LibraryTrackListPage kind={"favorites" as TrackListKind} />,
  },
  {
    key: "downloaded",
    label: "已下载",
    systemName: "arrow.down.circle",
    color: ACCENT,
    destination: <LibraryTrackListPage kind={"downloaded" as TrackListKind} />,
  },
  {
    key: "all",
    label: "全部歌曲",
    systemName: "music.note",
    color: ACCENT,
    destination: <LibraryTrackListPage kind={"all" as TrackListKind} />,
  },
]

function EntryRow({ entry }: { entry: Entry }) {
  return (
    <NavigationLink destination={entry.destination}>
      <HStack spacing={14}>
        <Image
          systemName={entry.systemName}
          font="title3"
          foregroundStyle={entry.color}
          frame={{ width: 30, height: 30 }}
        />
        <Text font="body">{entry.label}</Text>
      </HStack>
    </NavigationLink>
  )
}

export function LibraryView(props: {
  navigationTitle?: string
  navigationBarTitleDisplayMode?: "automatic" | "inline" | "large"
  onExit?: () => void
  showExit?: boolean
}) {
  const showExit = props.showExit ?? Script.env === "index"
  const exit = props.onExit ?? (() => Script.minimize())
  return (
    <List
      listStyle="insetGroup"
      navigationTitle={props.navigationTitle ?? "资料库"}
      navigationBarTitleDisplayMode={props.navigationBarTitleDisplayMode}
      toolbar={showExit ? {
        topBarLeading: [<Button title="退出" systemImage="xmark" action={exit} />],
      } : undefined}
    >
      <Section>
        {ENTRIES.map((entry) => (
          <EntryRow key={entry.key} entry={entry} />
        ))}
      </Section>
    </List>
  )
}
