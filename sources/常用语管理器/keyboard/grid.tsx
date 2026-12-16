import {
  Text,
  LazyVGrid,
  Divider,
  VStack,
  HStack,
  Spacer,
  useState,
  Button,
  Group,
  ScrollView,
} from "scripting";
import {
  StorageData,
  StorageDataItem,
  getStorage,
  setStorage,
} from "../util/storage";
import { View as ToolbarView } from "./toolbar";

export function View() {
  const [data, setData] = useState<StorageData>(getStorage());

  return (
    <>
      <ToolbarView data={data} setData={setData} />
      <ScrollView>
        <LazyVGrid
          columns={[
            {
              size: { type: "adaptive" as const, min: 160 },
            },
          ]}>
          {data.map((item, idx) => (
            <ItemView
              key={item.title}
              idx={idx}
              item={item}
              data={data}
              setData={setData}
            />
          ))}
        </LazyVGrid>
      </ScrollView>
    </>
  );
}

function ItemView({
  item,
  idx,
  data,
  setData,
}: {
  item: StorageDataItem;
  idx: number;
  data: StorageData;
  setData: (d: StorageData) => void;
}) {
  const { title, content } = item;

  return (
    <Button
      buttonStyle={"plain"}
      action={async () => {
        await CustomKeyboard.insertText(content);
      }}>
      <VStack
        padding
        alignment="leading"
        background={"secondarySystemBackground"}
        contextMenu={{
          menuItems: (
            <Group>
              {/* <Button
                title={"插入"}
                systemImage={"doc.on.arrow"}
                action={async () => {
                  await CustomKeyboard.insertText(content);
                }}
              /> */}
              <Button
                title={"拷贝"}
                systemImage={"doc.on.doc"}
                action={async () => {
                  await Clipboard.copyText(content);
                }}
              />
              <Button
                title={"删除"}
                role={"destructive"}
                systemImage={"trash"}
                action={async () => {
                  const newData = [...data];
                  newData.splice(idx, 1);
                  setData(newData);
                  setStorage(newData);
                }}
              />
            </Group>
          ),
        }}
        clipShape={{
          type: "rect",
          cornerRadius: 16,
        }}>
        <HStack padding={{ bottom: -4 }}>
          <Text lineLimit={1} fontWeight={"semibold"}>
            {title}
          </Text>
          <Spacer />
        </HStack>
        <Divider />
        <Text
          lineLimit={3}
          font={"footnote"}
          foregroundStyle={"secondaryLabel"}
          padding={{ bottom: -7 }}>
          {content}
        </Text>
        <Spacer />
      </VStack>
    </Button>
  );
}
