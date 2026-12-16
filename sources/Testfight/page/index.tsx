import {
  Button,
  HStack,
  Image,
  List,
  Navigation,
  NavigationStack,
  ProgressView,
  Script,
  Section,
  Spacer,
  Text,
  useEffect,
  useObservable,
} from "scripting";
import { tf } from "../class/testfight";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        toolbar={{
          cancellationAction: [
            <Button
              title={"关闭"}
              systemImage={"xmark"}
              action={() => {
                dismiss();
              }}
            />,
          ],
          confirmationAction: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                tf.save();
                dismiss();
              }}
            />,
          ],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  return (
    <List>
      <Section title={"状态"}>
        <LinkView />
      </Section>
    </List>
  );
}

function LinkView() {
  const list = useObservable(tf.list);
  return (
    <>
      {list.value.map((i, index) => (
        <CountryItem
          key={i.id}
          index={index}
          trailingSwipeActions={{
            actions: [
              <Button
                title={"删除"}
                role={"destructive"}
                action={() => {
                  tf.list.splice(index, 1);
                  list.setValue([...tf.list]);
                }}
              />,
              <Button
                title={"编辑"}
                action={async () => {
                  const r = await Dialog.prompt({
                    title: "编辑",
                    message: "请输入TF链接",
                    defaultValue: `https://testflight.apple.com/join/${i.id}`,
                  });
                  if (r) {
                    const id = r.split("/").pop() || "";
                    const { title, status, icon } = await tf.status(id);
                    tf.list[index] = { id, title, status, icon, enabled: i.enabled };
                    list.setValue([...tf.list]);
                  }
                }}
              />,
            ],
          }}
        />
      ))}
      <Button
        title={"添加"}
        systemImage={"plus.circle.fill"}
        symbolRenderingMode={"multicolor"}
        action={async () => {
          try {
            const r = await Dialog.prompt({ title: "添加", message: "请输入TF链接" });
            if (r) {
              const id = r.split("/").pop() || "";

              // 去重
              if (tf.list.map((i) => i.id).includes(id)) throw "TF链接已存在";

              const { title, status, icon } = await tf.status(id);
              tf.list.push({ id, title, status, icon, enabled: true });
              tf.list.sort((a, b) => a.title.localeCompare(b.title));
              list.setValue([...tf.list]);
            }
          } catch (e) {
            Dialog.alert({
              title: "错误",
              message: String(e),
            });
          }
        }}
      />
    </>
  );
}

function CountryItem({ index }: { index: number }) {
  const v = useObservable<boolean>(tf.list[index].enabled);
  return (
    <HStack
      onTapGesture={() => {
        tf.list[index].enabled = !v.value;
        v.setValue(!v.value);
      }}>
      <Button
        buttonStyle={"plain"}
        disabled={!v.value}
        action={() => {
          tf.list[index].enabled = !v.value;
          v.setValue(!v.value);
        }}>
        <HStack contentShape={"rect"}>
          <Image
            imageUrl={tf.list[index].icon}
            resizable={true}
            frame={{ height: 22, width: 22 }}
            clipShape={{ type: "rect", cornerRadius: 5 }}
            offset={{ x: 1, y: 0 }}
          />
          <Text offset={{ x: 10, y: 0 }}>{tf.list[index].title}</Text>
          <Spacer />
          <StatusView index={index} />
        </HStack>
      </Button>
    </HStack>
  );
}

function StatusView({ index }: { index: number }) {
  const s = useObservable<boolean>();

  async function init() {
    const { status } = await tf.status(tf.list[index].id);
    s.setValue(status);
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <HStack
      contextMenu={{
        menuItems: (
          <>
            <Section>
              <Button
                title={"刷新"}
                systemImage={"arrow.clockwise"}
                action={() => {
                  s.setValue(undefined);
                  init();
                }}
              />
            </Section>
            <Section>
              <Button
                title={"拷贝"}
                systemImage={"doc.on.doc"}
                action={() =>
                  Pasteboard.setString(`https://testflight.apple.com/join/${tf.list[index].id}`)
                }
              />
              <Button
                title={"打开"}
                systemImage={"link"}
                action={() =>
                  Safari.openURL(`https://testflight.apple.com/join/${tf.list[index].id}`)
                }
              />
            </Section>
          </>
        ),
      }}>
      {s.value === undefined ? (
        <ProgressView frame={{ height: 20, width: 20 }} />
      ) : (
        <Image
          systemName={s.value ? "checkmark.app" : "xmark.app"}
          fontWeight={"medium"}
          foregroundStyle={s.value ? "systemGreen" : "systemRed"}
          frame={{ height: 20, width: 20 }}
          imageScale={"large"}
        />
      )}
    </HStack>
  );
}
