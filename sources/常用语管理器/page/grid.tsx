import {
  Text,
  LazyVGrid,
  Divider,
  VStack,
  HStack,
  Spacer,
  useState,
  Button,
  Navigation,
  Group,
  ScrollView,
} from "scripting";
import { View as EditView } from "./edit";
import {
  StorageData,
  StorageDataItem,
  getStorage,
  setStorage,
} from "../util/storage";

export function View() {
  const [data, setData] = useState<StorageData>(getStorage());

  return (
    <ScrollView
      refreshable={async () => {
        // await new Promise((r: any) => setTimeout(r, 1000));
        setData(getStorage());
      }}>
      <LazyVGrid
        columns={[
          {
            size: { type: "adaptive" as const, min: 160 },
          },
        ]}
        toolbar={{
          topBarTrailing: [
            <Button
              title={"添加"}
              systemImage={"plus"}
              action={async () => {
                const item: StorageDataItem | undefined =
                  await Navigation.present({
                    element: <EditView title={""} content={""} />,
                  });
                if (item) {
                  const newData = [item, ...data];
                  setData(newData);
                  setStorage(newData);
                }
              }}
            />,
          ],
        }}>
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
    <VStack
      padding
      alignment="leading"
      background={"secondarySystemBackground"}
      contextMenu={{
        menuItems: (
          <Group>
            <Button
              title={"编辑"}
              systemImage={"pencil"}
              action={async () => {
                const item: StorageDataItem | undefined =
                  await Navigation.present({
                    element: <EditView title={title} content={content} />,
                  });
                if (item) {
                  const newData = [...data];
                  newData[idx] = item;
                  setData(newData);
                  setStorage(newData);
                }
              }}
            />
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
        padding={{ bottom: -9 }}>
        {content}
      </Text>
      <Spacer />
    </VStack>
  );
}
