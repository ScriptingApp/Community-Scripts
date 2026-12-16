import {
  Button,
  ContentUnavailableView,
  HStack,
  Image,
  List,
  Navigation,
  NavigationStack,
  Path,
  ProgressView,
  Script,
  Section,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
  ToolbarSpacer,
  VStack,
  fetch,
  useObservable,
} from "scripting"
import { music } from "../util/music"
import { readFolder, setting } from "../util/fs"
import { ID3Writer } from "../module/browser-id3-writer"
import { View as SettingView } from "./setting"

const iconSize = 28

export function View() {
  const dismiss = Navigation.useDismiss()
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        toolbar={
          <Toolbar>
            <ToolbarItem placement={"topBarTrailing"}>
              <Button
                title={"设置"}
                systemImage={"gear"}
                action={() => Navigation.present(<SettingView />)}
              />
            </ToolbarItem>
            <ToolbarSpacer placement={"topBarTrailing"} />
            <ToolbarItem placement={"topBarTrailing"}>
              <Button
                title={"打开文件夹"}
                systemImage={"folder"}
                action={() => Safari.openURL(Path.join("shareddocuments://", setting.path))}
              />
            </ToolbarItem>
            <ToolbarItem placement={"topBarLeading"}>
              <Button title={"退出"} systemImage={"xmark"} action={dismiss} />
            </ToolbarItem>
          </Toolbar>
        }
      />
    </NavigationStack>
  )
}

function StackView() {
  const query = useObservable<string>("")
  const res = useObservable<any[] | null>()
  const presented = useObservable(true)

  async function search() {
    if (!query.value) return

    res.setValue(null) // 加载动画

    music.search(query.value).then((r) => {
      // console.log(JSON.stringify(r));

      const byProvider = r.items
        .filter((i: any) => i.cover)
        .reduce((map: any, item: any) => {
          (map[item.provider] ??= []).push(item)
          return map
        }, {})

      res.setValue(byProvider)
    })
  }

  return (
    <VStack
      searchable={{ value: query, presented: presented }}
      onSubmit={{ triggers: "search", action: search }}>
      {res.value === undefined ? (
        <></>
      ) : res.value === null ? (
        <ProgressView />
      ) : res.value.length === 0 ? (
        <ContentUnavailableView title="暂无搜索结果" systemImage="magnifyingglass" />
      ) : (
        <List>
          {Object.entries(res.value).map(([provider, items]: any) => (
            <SectionView title={provider} items={items} />
          ))}
        </List>
      )}
    </VStack>
  )
}

function SectionView({ title, items }: { title: string; items: any[] }) {
  return (
    <Section header={<Text>{title}</Text>}>
      {items.map((i: any) => (
        <ItemView info={i} />
      ))}
    </Section>
  )
}

function ItemView({ info }: { info: any }) {
  const imgSize = 47
  const sheet = useObservable(false)

  if (!info.cover) return <></>
  return (
    <HStack
      contentShape={"rect"}
      onTapGesture={() => sheet.setValue(true)}
      sheet={{
        content: <SheetView info={info} presentationDetents={["medium"]} />,
        isPresented: sheet,
      }}>
      <Image
        imageUrl={info.cover || ""}
        resizable={true}
        frame={{ height: imgSize, width: imgSize }}
        clipShape={{ type: "rect", cornerRadius: 8 }}
      />
      <VStack alignment={"leading"} lineLimit={1}>
        <Text font={"headline"}>{info.title}</Text>
        <Text font={"footnote"} foregroundStyle={"secondaryLabel"}>
          {info.album || "N/A"}
        </Text>
      </VStack>
      <Spacer />
    </HStack>
  )
}

function SheetView({ info }: { info: any }) {
  const dismiss = Navigation.useDismiss()
  return (
    <NavigationStack>
      <List
        navigationTitle={info.title}
        navigationBarTitleDisplayMode={"inline"}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [<SaveButton info={info} />],
        }}>
        <Section title={"艺术家"}>
          <Text>{info.artist || "N/A"}</Text>
        </Section>
        <Section title={"专辑"}>
          <Text>{info.album || "N/A"}</Text>
        </Section>
      </List>
    </NavigationStack>
  )
}

function SaveButton({ info }: { info: any }) {
  const status = useObservable<string>("下载")
  console.log(info)
  return (
    <Button
      contentTransition="symbolEffect"
      disabled={status.value === "下载中"}
      action={async () => {
        try {
          status.setValue("下载中")
          await saveMusic(info)
          status.setValue("已下载")
        } catch (e) {
          Dialog.alert({ title: "错误", message: String(e) })
        }
      }}>
      {/* <HStack> */}
      {status.value === "下载中" ? (
        <ProgressView frame={{ height: iconSize, width: iconSize }} />
      ) : status.value === "已下载" ? (
        <Image systemName={"checkmark"} frame={{ height: iconSize, width: iconSize }} />
      ) : (
        <Image systemName={"icloud.and.arrow.down"} frame={{ height: iconSize, width: iconSize }} />
      )}
      {/* <Text>{status.value}</Text> */}
      {/* </HStack> */}
    </Button>
  )
}

async function saveMusic(info: any) {
  const folder = await readFolder(setting.path)
  const filename = `${info.provider}-${info.id}.mp3`
  if (!folder.includes(filename)) {
    const started = await BackgroundKeeper.keepAlive()

    const file = await music.download(info.id, info.provider, filename)
    const writer = new ID3Writer(file)
    if (info.title) writer.setFrame("TIT2", info.title)
    if (info.album) writer.setFrame("TALB", info.album)
    if (info.artist) writer.setFrame("TPE1", [info.artist])
    if (info.cover) {
      writer.setFrame("APIC", {
        type: 3,
        data: await fetch(info.cover).then(r => r.bytes()),
        description: "cover",
      })
    }
    
    writer.addTag()

    await FileManager.writeAsBytes(
      Path.join(setting.path, filename),
      new Uint8Array(writer.arrayBuffer),
    )

    if (started) await BackgroundKeeper.stopKeepAlive()
  }
}
