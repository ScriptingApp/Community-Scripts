import {
  Button,
  HStack,
  Image,
  List,
  TextField,
  Section,
  useState,
  Navigation,
  NavigationStack,
  Widget,
} from "scripting";
import { getTitle, setTitle } from "../util/storage/title";
import { getUrl, setUrl } from "../util/storage/url";
import { API } from "../util/api";

let urlConfig = getUrl();
function readUrl(): string {
  return urlConfig;
}

let titleConfig = getTitle();
function readTitle(): string {
  return titleConfig;
}

export function View() {
  const dismiss = Navigation.useDismiss();

  return (
    <NavigationStack>
      <List
        navigationTitle={"设置"}
        toolbar={{
          topBarLeading: [
            <Button
              title="保存"
              action={() => {
                setTitle(readTitle());
                setUrl(readUrl());
                dismiss();
              }}
            />,
          ],
          topBarTrailing: [
            <Button
              title="预览"
              action={async () => {
                await Widget.preview();
              }}
            />,
          ],
        }}>
        <TitleSection />
        <UrlSection />
      </List>
    </NavigationStack>
  );
}

function TitleSection() {
  const [title, setTitle] = useState(readTitle());
  const [loading, setLoading] = useState(false);

  return (
    <Section title="小组件标题">
      <HStack>
        <TextField
          title="请输入标题（可选）"
          value={title}
          onChanged={(v) => {
            titleConfig = v;
            setTitle(v);
          }}
        />
        <Button
          disabled={loading}
          action={async () => {
            setLoading(true);

            const api = new API(readUrl());
            await api.fetchData();
            titleConfig = api.title;
            setTitle(api.title);

            setLoading(false);
          }}>
          <Image systemName="arrow.2.circlepath" />
        </Button>
      </HStack>
    </Section>
  );
}

function UrlSection() {
  const [url, setUrl] = useState(readUrl());

  return (
    <Section title="订阅链接">
      <TextField
        title="请输入订阅链接"
        value={url}
        onChanged={(v) => {
          urlConfig = v;
          setUrl(v);
        }}
      />
    </Section>
  );
}
