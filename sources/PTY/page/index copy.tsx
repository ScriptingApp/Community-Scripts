import {
  Button,
  Divider,
  Group,
  Image,
  Navigation,
  NavigationStack,
  ProgressView,
  Rectangle,
  ScrollView,
  Script,
  Text,
  TextField,
  VStack,
  createContext,
  useEffect,
  useObservable,
  useSelector,
  useState,
} from "scripting";
import { SettingView } from "./setting";
import { ssh } from "../util/ssh";
import ansiRegex from "../module/ansi-regex";
export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        navigationBarTitleDisplayMode={"inline"}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title={"设置"}
              systemImage={"gear"}
              action={() => {
                Navigation.present(<SettingView />);
              }}
            />,
          ],
        }}
      />
    </NavigationStack>
  );
}

const OutputContext = createContext<{
  output: string[];
  setOutput: (value: string[] | ((prev: string[]) => string[])) => void;
}>();

function OutputProvider({ children }: { children: JSX.Element }) {
  const [output, setOutput] = useState<string[]>([]);
  return <OutputContext.Provider value={{ output, setOutput }}>{children}</OutputContext.Provider>;
}

function StackView() {
  return (
    <OutputProvider>
      <ScrollView
        // defaultScrollAnchor={"bottom"}
        toolbar={{
          topBarTrailing: [<LoadButton />],
        }}
        overlay={{
          alignment: "bottom",
          content: <InputView padding={true} />,
        }}>
        <VStack alignment={"leading"} padding={{ bottom: 80, leading: true, trailing: true }}>
          <OutputView />
        </VStack>
      </ScrollView>
    </OutputProvider>
  );
}

function LoadButton() {
  const setOutput = useSelector(OutputContext, (c) => c.setOutput);
  const [load, setLoad] = useState(true);

  async function init() {
    await ssh.init().then(async (r) => {
      if (!r) return;
      ssh.SSH = r;
      setLoad(false);
      ssh.WRITER = await ssh.SSH.withPTY({
        onOutput: (d) => {
          setOutput((prev: string[]) => {
            const o = d.toRawString()!.replace(ansiRegex(), "").trim();
            // console.log("Output:", JSON.stringify(o));
            return [...prev, o];
          });
          return true;
        },
        onError: (e) => {
          throw new Error(e);
        },
      });
    });
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <Button
      action={() => {
        setLoad(true);
        setOutput([]);
        ssh.close().then(() => {
          ssh.PATH = "";
          ssh.CMD = "";
          init();
        });
      }}>
      {load ? (
        <ProgressView frame={{ width: 26 }} />
      ) : (
        <Image systemName={"arrow.trianglehead.clockwise"} />
      )}
    </Button>
  );
}

function InputView() {
  return (
    <InputViewComp
      padding={true}
      background={"secondarySystemBackground"}
      clipShape={{
        type: "rect",
        cornerRadius: 16,
      }}
    />
  );
}

function InputViewComp() {
  const value = useObservable<string>("");

  useEffect(() => {
    if (value.value.endsWith("\n")) {
      ssh.run(value.value);
      ssh.CMD = value.value;
      value.setValue("");
    }
  }, [value.value]);

  return (
    <TextField
      title={""}
      // disabled={path === ""}
      autofocus={true}
      value={value}
      axis="vertical"
      lineLimit={{ min: 1, max: 1 }}
    />
  );
}

function removeBackspaces(str: string) {
  const result = [];
  for (const ch of str) {
    if (ch === "\b") {
      result.pop(); // 删除前一个字符
    } else {
      result.push(ch);
    }
  }
  return result.join("");
}

function OutputView() {
  const content = useSelector(OutputContext, (c) => c.output);
  if (content.length === 0) return <Rectangle hidden={true} />;

  let globalContent: [string, string][] = [["", ""]];
  let isCmd = false;
  content
    .join("")
    .split("\n")
    .forEach((i) => {
      if (!i || i === "%") {
        return;
      } else if (/^\w+@/.test(i)) {
        // 路径新加一项
        globalContent.push(["", i + " "]);
        isCmd = true;
      } else if (isCmd) {
        globalContent[globalContent.length - 1][1] += removeBackspaces(i);
        isCmd = false;
      } else {
        globalContent[globalContent.length - 1][0] += i;
        // console.log(i, removeBackspaces(i));
      }
    });

  return (
    <>
      {globalContent.map(([output, path]) => {
        return (
          <>
            <Text
              font={"subheadline"}
              // foregroundStyle={"secondaryLabel"}
              contextMenu={getContextMenu(path)}>
              {path}
            </Text>
            <Text font={"subheadline"} foregroundStyle={"secondaryLabel"}>
              {output}
            </Text>
            <Divider />
          </>
        );
      })}
    </>
  );
  // globalContent.forEach(([path, output]) => {
  //   return (
  //     <>
  //       <Text
  //         font={"subheadline"}
  //         // foregroundStyle={"secondaryLabel"}
  //         contextMenu={getContextMenu(path)}>
  //         {path}
  //       </Text>
  //       <Text
  //         font={"subheadline"}
  //         foregroundStyle={"secondaryLabel"}
  //         contextMenu={getContextMenu(output)}>
  //         {output}
  //       </Text>
  //     </>
  //   );
  // });
}

function getContextMenu(content: string) {
  return {
    // preview: <Text padding={true}>{content}</Text>,
    menuItems: (
      <Group>
        <Button
          title={"拷贝"}
          systemImage={"doc.on.doc"}
          action={() => {
            Pasteboard.setString(content);
          }}
        />
        <Button
          title={"共享"}
          systemImage={"square.and.arrow.up"}
          action={() => {
            ShareSheet.present([content]);
          }}
        />
      </Group>
    ),
  };
}
