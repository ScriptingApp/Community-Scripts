import {
  Button,
  Navigation,
  NavigationStack,
  ProgressView,
  useEffect,
  useObservable,
} from "scripting";
import { View as UploadView } from "./upload";
import { itunes } from "../util/itunes";

export function View({ appid, region }: { appid: string; region: string }) {
  const dismiss = Navigation.useDismiss();
  const res = useObservable<any>(null);

  async function init() {
    try {
      const { results } = await itunes.lookup(appid, region);
      const i = await UIImage.fromURL(results[0].artworkUrl512);
      if (!i) return;
      res.setValue({ res: results[0], img: i });
    } catch (e) {
      await Dialog.alert({
        title: "错误",
        message: String(e),
      });
      dismiss();
    }
  }

  useEffect(() => {
    init();
  }, []);

  if (!res.value?.img) return <EmptyView />;

  return (
    <UploadView
      img={res.value.img}
      url={res.value.res.artworkUrl512}
      filename={res.value.res.trackName}
      scrollDisabled={true}
    />
  );
}

function EmptyView() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <ProgressView
        toolbar={{
          topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
        }}
      />
    </NavigationStack>
  );
}
