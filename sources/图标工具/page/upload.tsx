import {
  Button,
  ControlGroup,
  Group,
  Image,
  List,
  Navigation,
  NavigationStack,
  Picker,
  ProgressView,
  Section,
  Text,
  VStack,
  createContext,
  useContext,
  useEffect,
  useObservable,
} from "scripting";
import { github } from "../util/github";
import { resize } from "../util/resize";

const ImgContext = createContext<Observable<UIImage | undefined>>();

function ImgProvider({ children }: { children: JSX.Element }) {
  const img = useObservable<UIImage | undefined>();
  return <ImgContext.Provider value={img}>{children}</ImgContext.Provider>;
}

const SettingContext = createContext<Observable<{ shape: number; size: number }>>();

function SettingProvider({ children }: { children: JSX.Element }) {
  const img = useObservable({ shape: 0, size: 0 });
  return <SettingContext.Provider value={img}>{children}</SettingContext.Provider>;
}

export function View({ img, url, filename }: { img: UIImage; url?: string; filename?: string }) {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <ImgProvider>
        <StackView
          img={img}
          url={url}
          navigationTitle={filename}
          navigationBarTitleDisplayMode={"inline"}
          toolbar={{
            topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
            topBarTrailing: [<UploadButton img={img} filename={filename} />],
          }}
        />
      </ImgProvider>
    </NavigationStack>
  );
}

function StackView({ img, url }: { img: UIImage; url?: string }) {
  return (
    <VStack>
      <SettingProvider>
        <>
          <PreviewSec img={img} url={url} />
          <List>
            <ClipSec />
            <ResizeSec />
          </List>
        </>
      </SettingProvider>
    </VStack>
  );
}

function PreviewSec({ img, url }: { img: UIImage; url?: string }) {
  const image = useContext(ImgContext);
  const set = useContext(SettingContext);

  useEffect(() => {
    try {
      let newImg = img;

      if (set.value.size !== 0) {
        const r = newImg.preparingThumbnail({
          height: set.value.size,
          width: set.value.size,
        });
        if (!r) throw new Error("裁切失败");
        newImg = r;
      }

      switch (set.value.shape) {
        case 1: {
          newImg = img.renderedInCircle();
          if (!newImg) throw new Error("裁切失败");
        }
      }

      image.setValue(newImg);
    } catch (e) {
      Dialog.alert({ title: "错误", message: String(e) });
    }
  }, [set.value]);

  if (!image.value) return <ProgressView />;
  return (
    <Image
      image={image.value}
      clipShape={{ type: "rect", cornerRadius: 41 }}
      resizable={true}
      frame={{ height: 180, width: 180 }}
      contextMenu={{
        menuItems: (
          <Group>
            <ControlGroup>
              <Button
                title={"拷贝"}
                systemImage={"doc.on.doc"}
                action={() => Pasteboard.setImage(img)}
              />
              <Button
                title={"保存"}
                systemImage={"photo"}
                action={() => {
                  const i = img.toPNGData();
                  if (!i) return Dialog.alert({ message: "转换失败" });
                  Photos.savePhoto(i);
                }}
              />
              <Button
                title={"共享"}
                systemImage={"square.and.arrow.up"}
                action={() => ShareSheet.present([img])}
              />
              <Section>
                {url ? (
                  <Button
                    title={"拷贝链接"}
                    systemImage={"link"}
                    action={() => Pasteboard.setString(url)}
                  />
                ) : null}
              </Section>
            </ControlGroup>
          </Group>
        ),
      }}
    />
  );
}

function ClipSec() {
  const set = useContext(SettingContext);
  const v = useObservable(0);
  useEffect(() => {
    set.setValue({ shape: v.value, size: set.value.size });
  }, [v.value]);
  return (
    <Picker title="裁切图标" value={v}>
      <Text tag={0}>{"默认"}</Text>
      <Text tag={1}>{"圆形"}</Text>
    </Picker>
  );
}

function ResizeSec() {
  const set = useContext(SettingContext);
  const v = useObservable(0);

  useEffect(() => {
    set.setValue({ shape: set.value.shape, size: v.value });
  }, [v.value]);

  return (
    <Picker title="缩放图标" value={v}>
      <Text tag={0}>{"默认"}</Text>
      {resize.sizes.map((s) => (
        <Text tag={s}>{s}</Text>
      ))}
    </Picker>
  );
}

function UploadButton({ filename }: { img: UIImage; filename?: string }) {
  const dismiss = Navigation.useDismiss();
  const load = useObservable(false);
  const { value } = useContext(ImgContext);

  return (
    <Button
      action={async () => {
        try {
          if (!value) return Dialog.alert({ message: "图片加载失败" });

          const name = await Dialog.prompt({
            title: "请输入文件名",
            defaultValue: filename,
          });
          if (!name) return;

          // 开始上传
          load.setValue(true);
          const png = value.toPNGData();
          if (!png) throw new Error("转为 PNG 失败");
          const download_url = await github.upload(png, name + ".png");

          // Dialog.alert({
          //   message: "上传成功",
          // });

          const i = await Dialog.actionSheet({
            title: "上传成功",
            message: download_url,
            actions: [{ label: "拷贝链接" }],
          });

          switch (i) {
            case 0:
              Pasteboard.setString(download_url);
              break;
          }
          dismiss();
        } catch (e) {
          Dialog.alert({
            title: "错误",
            message: String(e),
          });
        } finally {
          load.setValue(false);
        }
      }}>
      {load.value ? <ProgressView /> : <Image systemName={"icloud.and.arrow.up"} />}
    </Button>
  );
}
