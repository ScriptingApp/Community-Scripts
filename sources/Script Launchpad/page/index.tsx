import {
  Button,
  Image,
  List,
  Navigation,
  NavigationStack,
  Path,
  ProgressView,
  Section,
  Spacer,
  HStack,
  Text,
  useEffect,
  useObservable,
  useState,
} from "scripting"
import { setting } from "../util/setting"

export function View() {
  const dismiss = Navigation.useDismiss()
  return (
    <NavigationStack>
      <List
        navigationTitle={"设置"}
        toolbar={{
          topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title="保存"
              systemImage={"checkmark"}
              action={() => {
                setting.list = setting.list.sort((a, b) => a.name.localeCompare(b.name, 'zh'))
                setting.save()
                dismiss()
              }}
            />,
          ],
        }}>
        <Section title="脚本列表">
          <ListView />
        </Section>
      </List>
    </NavigationStack>
  )
}

function ListView() {
  const [data, SetData] = useState<any>(null)

  useEffect(() => {
    const root = FileManager.scriptsDirectory
    FileManager.readDirectory(root).then(async (r) => {
      SetData(
        (
          await Promise.all(
            r.map(async (i: string) => {
              const path = Path.join(root, i, "script.json")
              if (!(await FileManager.exists(path))) return null
              return JSON.parse(await FileManager.readAsString(path))
            })
          )
        )
          .filter(Boolean)
          .sort((a, b) => a.name.localeCompare(b.name, 'zh'))
      )
    })
  }, [])

  if (data === null) return <ProgressView />

  return (
    <>
      {data.map((i: any, idx: number) => {
        return <ItemView key={idx} data={i} />
      })}
    </>
  )
}

function ItemView({ data }: { data: any }) {
  const { name, icon, color } = data
  const v = useObservable<boolean>(setting.has(name))
  return (
    <Button
      buttonStyle={"plain"}
      action={() => {
        setting.toggle({ name, icon, color })
        v.setValue(!v.value)
      }}>
      <HStack contentShape={"rect"}>
        <Text>{name}</Text>
        <Spacer />
        {v.value ? (
          <Image foregroundStyle={"accentColor"} fontWeight={"medium"} systemName={"checkmark"} />
        ) : null}
      </HStack>
    </Button>
  )
}
