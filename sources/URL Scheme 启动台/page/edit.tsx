import {
  Button,
  List,
  Navigation,
  NavigationStack,
  Section,
  TextField,
  useEffect,
  useObservable,
} from "scripting";

let globalTitle: string;
let globalOpenurl: string;

export function View({ title, openurl }: { title: string; openurl: string }) {
  const dismiss = Navigation.useDismiss();
  // 初始化
  globalTitle = title;
  globalOpenurl = openurl;
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"编辑"}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => dismiss({ title: globalTitle, openurl: globalOpenurl })}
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
      <Section title={"信息"}>
        <TitleSec />
        <OpenurlSec />
      </Section>
    </List>
  );
}

function TitleSec() {
  const v = useObservable<string>(globalTitle);
  useEffect(() => {
    globalTitle = v.value;
  }, [v.value]);
  return <TextField title={"标题"} value={v} />;
}

function OpenurlSec() {
  const v = useObservable<string>(globalOpenurl);
  useEffect(() => {
    globalOpenurl = v.value;
  }, [v.value]);
  return <TextField title={"URL Scheme"} value={v} />;
}
