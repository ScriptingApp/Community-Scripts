import {
  Button,
  Color,
  ColorPicker,
  HStack,
  Image,
  List,
  Menu,
  Navigation,
  NavigationStack,
  Script,
  Section,
  Spacer,
  Text,
  createContext,
  useEffect,
  useObservable,
  useSelector,
  useState,
} from "scripting";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={Script.name}
        toolbar={{
          topBarLeading: [<Button title={"退出"} systemImage={"xmark"} action={dismiss} />],
          topBarTrailing: [],
        }}
      />
    </NavigationStack>
  );
}

const PhotoContext = createContext<{
  photo: UIImage | null;
  setPhoto: (value: UIImage | ((prev: UIImage | null) => UIImage)) => void;
}>();

function PhotoProvider({ children }: { children: JSX.Element }) {
  const [photo, setPhoto] = useState<UIImage | null>(null);
  return <PhotoContext.Provider value={{ photo, setPhoto }}>{children}</PhotoContext.Provider>;
}

function StackView() {
  return (
    <List>
      <PhotoProvider>
        <>
          <Section title={"工具"}>
            <HStack
              toolbar={{
                topBarTrailing: [
                  <Menu title={"添加图片"} systemImage={"plus"}>
                    <CameraView />
                    <PhotoView />
                  </Menu>,
                ],
              }}>
              <ColorPickerView />
              <Spacer />
              <CopyButton />
            </HStack>
          </Section>
          <ImageView />
        </>
      </PhotoProvider>
    </List>
  );
}

let globalColor: Color = "rgba(0, 0, 0, 1.00)";
function ColorPickerView() {
  const color = useObservable<Color>(globalColor);

  useEffect(() => {
    globalColor = color.value;
  }, [color.value]);

  return (
    <HStack>
      <ColorPicker title="颜色选择器" labelsHidden={true} value={color} />
      <Text foregroundStyle={"secondaryLabel"}>{color.value}</Text>
    </HStack>
  );
}

function CopyButton() {
  const [isCopied, setIsCopied] = useState(false);
  return (
    <Button
      action={async () => {
        setIsCopied(true);
        Pasteboard.setString(globalColor);
        setTimeout(() => {
          setIsCopied(false);
        }, 800);
      }}>
      <Image
        font={"callout"}
        fontWeight={"medium"}
        frame={{ height: 2 }}
        contentTransition={"symbolEffect"}
        systemName={isCopied ? "checkmark" : "doc.on.doc"}
      />
    </Button>
  );
}

function CameraView() {
  const setPhoto = useSelector(PhotoContext, (ctx) => ctx.setPhoto);
  return (
    <Button
      title={"相机"}
      systemImage={"camera"}
      action={async () => {
        const selectedPhoto = await Photos.takePhoto();
        if (!selectedPhoto) return;
        setPhoto(selectedPhoto);
      }}
    />
  );
}

function PhotoView() {
  const setPhoto = useSelector(PhotoContext, (ctx) => ctx.setPhoto);
  return (
    <Button
      title={"照片"}
      systemImage={"photo"}
      action={async () => {
        const [selectedPhoto] = await Photos.pickPhotos(1);
        if (!selectedPhoto) return;
        setPhoto(selectedPhoto);
      }}
    />
  );
}

function ImageView() {
  const photo = useSelector(PhotoContext, (ctx) => ctx.photo);
  return (
    <>
      {photo === null ? null : (
        <Section
          //  title={"预览"}
          header={
            <HStack>
              <Text>{"预览"}</Text>
              <Spacer />
              <Button
                action={() => {
                  ShareSheet.present([photo]);
                }}>
                <Image systemName={"square.and.arrow.up"} symbolRenderingMode={"hierarchical"} />
              </Button>
            </HStack>
          }>
          <Image image={photo} scaleToFit={true} resizable={true} listRowInsets={0} />
        </Section>
      )}
    </>
  );
}
