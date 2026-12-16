import {
  List,
  TextField,
  Button,
  Section,
  Navigation,
  NavigationStack,
  useState,
} from "scripting";
import { StorageDataItem } from "../util/storage";

let newTitle = "";
let newContent = "";

function getNewItem() {
  return {
    title: newTitle,
    content: newContent,
  };
}

export function View({ title = "", content = "" }: StorageDataItem) {
  const dismiss = Navigation.useDismiss();

  newTitle = title;
  newContent = content;

  return (
    <NavigationStack>
      <List
        navigationTitle="编辑模版"
        toolbar={{
          topBarTrailing: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                if (newTitle !== "" || newContent !== "") {
                  dismiss(getNewItem());
                } else {
                  dismiss();
                }
              }}
            />,
          ],
        }}>
        <Section title="标题">
          <TitleView value={title} />
        </Section>
        <Section title="内容">
          <ContentView value={content} />
        </Section>
      </List>
    </NavigationStack>
  );
}

function TitleView({ value }: { value: string }) {
  const [title, setTitle] = useState(value);

  return (
    <TextField
      autofocus
      title="请输入模版标题"
      value={title}
      onChanged={(v) => {
        setTitle(v);
        newTitle = v;
      }}
    />
  );
}

function ContentView({ value }: { value: string }) {
  const [content, setContent] = useState(value);

  return (
    <TextField
      //   autofocus
      title="请输入模版内容"
      value={content}
      onChanged={(v) => {
        setContent(v);
        newContent = v;
      }}
    />
  );
}
