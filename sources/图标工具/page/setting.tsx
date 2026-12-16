import {
  Button,
  HStack,
  Image,
  Label,
  List,
  Navigation,
  NavigationStack,
  Section,
  Spacer,
  Text,
  TextField,
  useEffect,
  useObservable,
} from "scripting";
import { github } from "../util/github";
import { itunes } from "../util/itunes";
import { resize } from "../util/resize";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"设置"}
        toolbar={{
          topBarLeading: [
            <Button
              title={"关闭"}
              systemImage={"xmark"}
              action={() => {
                // itunes.readStorage();
                // resize.readStorage();
                dismiss();
              }}
            />,
          ],
          topBarTrailing: [
            <Button
              title={"保存"}
              systemImage={"checkmark"}
              action={() => {
                itunes.save();
                github.save();
                resize.save();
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
      <Section
        header={<Text>{"GitHub"}</Text>}
        footer={
          <Text
            attributedString={`[生成 Classic Token](https://github.com/settings/tokens/new) 并勾选 Repo 权限`}
          />
        }>
        <ItemView key={"TOKEN"} title={"Token"} field={"TOKEN"} />
        <ItemView key={"OWNER"} title={"所有者"} field={"OWNER"} />
        <ItemView key={"REPO"} title={"仓库"} field={"REPO"} />
        <ItemView key={"PATH"} title={"路径（默认根目录）"} field={"PATH"} />
      </Section>
      <Section title={"App Store 地区"}>
        <CountriesView />
      </Section>
      <Section title={"自定义尺寸"}>
        <ResizeView />
      </Section>
    </List>
  );
}

function ItemView({ title, field }: { title: string; field: "TOKEN" | "OWNER" | "REPO" | "PATH" }) {
  const value = useObservable(github[field]);

  useEffect(() => {
    github[field] = value.value;
  }, [value.value]);

  return <TextField title={title} value={value} />;
}

function CountriesView() {
  const list = useObservable(itunes.countries);

  function onAdd(region: string, enabled: boolean) {
    itunes.countries = [...list.value, { region: region, enabled: enabled }];
    list.setValue(itunes.countries);
  }

  function onDelete(index: number) {
    itunes.countries = list.value.filter((_, idx) => idx !== index);
    list.setValue(itunes.countries);
  }

  function onEdit(index: number, region: string, enabled: boolean) {
    itunes.countries = [...list.value];
    itunes.countries[index] = { region: region, enabled: enabled };
    list.setValue(itunes.countries);
  }

  return (
    <>
      {list.value.map((i, idx) => (
        <CountryItem
          idx={idx}
          title={i.region}
          enabled={i.enabled}
          trailingSwipeActions={{
            actions: [
              <Button title={"删除"} role={"destructive"} action={() => onDelete(idx)} />,
              <Button
                title={"编辑"}
                action={async () => {
                  const r = await Dialog.prompt({
                    title: "编辑",
                    message: "请输入国家代码",
                    defaultValue: i.region,
                  });
                  if (r) onEdit(idx, r, i.enabled);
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
            const r = await Dialog.prompt({ title: "添加", message: "请输入国家代码" });
            if (r) onAdd(r, true);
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

function CountryItem({ idx, title, enabled }: { idx: number; title: string; enabled: boolean }) {
  const v = useObservable<boolean>(enabled);
  return (
    <Button
      buttonStyle={"plain"}
      action={() => {
        itunes.countries[idx].enabled = !v.value;
        v.setValue(!v.value);
      }}>
      <HStack contentShape={"rect"}>
        <Text>{title}</Text>
        <Spacer />
        {v.value ? (
          <Image foregroundStyle={"accentColor"} fontWeight={"medium"} systemName={"checkmark"} />
        ) : null}
      </HStack>
    </Button>
  );
}

function ResizeView() {
  const v = useObservable(resize.sizes);

  function onAdd(size: number) {
    resize.sizes = [...v.value, size];
    v.setValue(resize.sizes);
  }

  function onDelete(index: number) {
    resize.sizes = v.value.filter((_, idx) => idx !== index);
    v.setValue(resize.sizes);
  }

  function onEdit(index: number, size: number) {
    resize.sizes = [...v.value];
    resize.sizes[index] = size;
    v.setValue(resize.sizes);
  }

  return (
    <>
      {v.value.map((i, idx) => (
        <Text
          trailingSwipeActions={{
            actions: [
              <Button title={"删除"} role={"destructive"} action={() => onDelete(idx)} />,
              <Button
                title={"编辑"}
                action={async () => {
                  const r = await Dialog.prompt({
                    title: "编辑",
                    message: "请输入分辨率",
                    defaultValue: String(i),
                  });
                  if (r) onEdit(idx, Number(r));
                }}
              />,
            ],
          }}>
          {i}
        </Text>
      ))}
      <Button
        title={"添加"}
        systemImage={"plus.circle.fill"}
        symbolRenderingMode={"multicolor"}
        action={async () => {
          try {
            const r = await Dialog.prompt({ title: "添加", message: "请输入分辨率" });
            if (r) onAdd(Number(r));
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
