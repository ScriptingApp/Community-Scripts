import {
  VStack,
  Text,
  Section,
  List,
  Navigation,
  NavigationStack,
  Button,
  useState,
  useEffect,
  ProgressView,
  Menu,
  Group,
} from "scripting";
import { analyse } from "../util/ai";
import { iztro } from "../util/iztro";
import { formatDate } from "../util/format";

let globalResult: any = null;
let globalGender: string = "";
let globalDate: string = "";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"AI分析"}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  const [data, setData] = useState<any>(globalResult);

  async function run() {
    const res = await analyse(JSON.stringify(iztro.data));
    globalResult = res;
    globalGender = iztro.gender;
    globalDate = formatDate(iztro.date);
    setData(res);
  }

  useEffect(() => {
    if (globalResult === null) run();
  }, []);

  if (data === null) return <ProgressView />;
  const info = `${globalDate} - ${globalGender}`;

  return (
    <List
      refreshable={run}
      toolbar={{
        topBarTrailing: [
          <Menu title="共享" systemImage={"square.and.arrow.up"}>
            <Button
              title={"AI分析结果"}
              systemImage={"sparkle"}
              action={async () => {
                ShareSheet.present([JSON.stringify(data)]);
              }}
            />
            <Button
              title={"命盘数据"}
              systemImage={"doc"}
              action={() => {
                ShareSheet.present([JSON.stringify(iztro.data)]);
              }}
            />
          </Menu>,
        ],
      }}>
      <Section title={"个人信息"}>
        <Text
          foregroundStyle={"secondaryLabel"}
          contextMenu={{
            menuItems: (
              <Group>
                <Button
                  title={"拷贝"}
                  systemImage={"doc.on.doc"}
                  action={async () => {
                    Pasteboard.setString(info);
                  }}
                />
              </Group>
            ),
          }}>
          {info}
        </Text>
      </Section>
      <Section title={"大流年"}>
        <ItemView title={"总格"} content={data.big.content} />
      </Section>
      <Section title={"小流年"}>
        {(globalGender === "男"
          ? [
              "命",
              "兄弟",
              "夫妻",
              "子女",
              "财帛",
              "疾厄",
              "迁移",
              "仆役",
              "官禄",
              "田宅",
              "福德",
              "父母",
            ]
          : [
              "命",
              "父母",
              "福德",
              "田宅",
              "官禄",
              "仆役",
              "迁移",
              "疾厄",
              "财帛",
              "子女",
              "夫妻",
              "兄弟",
            ]
        ).map((item: string) => {
          return <ItemView title={item + "宫"} content={data.small[item].content} />;
        })}
      </Section>
    </List>
  );
}

function ItemView({ title, content }: { title: string; content: string }) {
  return (
    <VStack
      alignment={"leading"}
      contextMenu={{
        menuItems: (
          <Group>
            <Button
              title={"拷贝"}
              systemImage={"doc.on.doc"}
              action={async () => {
                Pasteboard.setString(title + "\n" + content);
              }}
            />
          </Group>
        ),
      }}>
      <Text font={"headline"}>{title}</Text>
      <Text foregroundStyle={"secondaryLabel"} font={"subheadline"}>
        {content}
      </Text>
    </VStack>
  );
}
