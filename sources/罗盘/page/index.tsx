import {
  Button,
  Circle,
  HStack,
  Image,
  List,
  Navigation,
  NavigationStack,
  Rectangle,
  Section,
  Spacer,
  Text,
  ZStack,
  createContext,
  useEffect,
  useMemo,
  useObservable,
  useContext,
} from "scripting";
import { getCompassText } from "../util/compass";
import { layout } from "../util/const";
import { View as CompassCompView } from "./compass";

const DegreeContext = createContext<Observable<number>>();
function DegreeProvider({ children }: { children: JSX.Element }) {
  const degree = useObservable(0);
  return <DegreeContext.Provider value={degree}>{children}</DegreeContext.Provider>;
}

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack scrollDisabled={true}>
      <List
        navigationTitle={"罗盘"}
        toolbar={{
          topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
        }}>
        <DegreeProvider>
          <LayoutView />
        </DegreeProvider>
      </List>
    </NavigationStack>
  );
}

function LayoutView() {
  const degree = useContext(DegreeContext);

  async function init() {
    try {
      await Location.startUpdatingHeading();

      let latestHeading = 0;

      Location.addHeadingListener((heading) => {
        latestHeading = heading.magneticHeading;
      });

      const loop = () => {
        let delta = latestHeading - degree.value;

        if (delta < -180) delta += 360;
        else if (delta > 180) delta -= 360;

        degree.setValue(delta + degree.value);

        setTimeout(loop, 800);
      };

      loop();
    } catch (e) {
      Dialog.alert({
        title: "错误",
        message: String(e),
      });
    }
  }

  useEffect(() => {
    init();
  }, []);

  return (
    <>
      <MessageView />
      <GraphView />
    </>
  );
}

function MessageView() {
  return (
    <Section title={"信息"}>
      {layout.map(({ type }, idx) => (
        <HStack>
          <Text>{type}</Text>
          <Spacer />
          <ContentView idx={idx} />
        </HStack>
      ))}
    </Section>
  );
}

function ContentView({ idx }: { idx: number }) {
  const { value: degree } = useContext(DegreeContext);
  return <Text foregroundStyle={"secondaryLabel"}>{getCompassText(degree, idx)}</Text>;
}

function GraphView() {
  return (
    <Section title="罗盘">
      <ZStack listRowInsets={0} frame={{ height: 390 }}>
        <CompassView />
        <PointerView />
        <Circle
          frame={{ height: 68 }}
          overlay={<LocationButtonView />}
          fill={"tertiarySystemBackground"}
          shadow={{
            color: "systemBackground",
            radius: 6,
          }}
        />
      </ZStack>
    </Section>
  );
}

function LocationButtonView() {
  const isLock = useObservable(false);
  return (
    <Button
      buttonStyle={"plain"}
      action={async () => {
        if (isLock.value) {
          HapticFeedback.notificationSuccess();
          await Location.startUpdatingHeading();
          isLock.setValue(false);
        } else {
          HapticFeedback.notificationError();
          Location.stopUpdatingHeading();
          isLock.setValue(true);
        }
      }}>
      <Image
        systemName={isLock.value ? "location.fill" : "lock.fill"}
        contentTransition={"symbolEffect"}
        font={"largeTitle"}
        foregroundStyle={"secondaryLabel"}
      />
    </Button>
  );
}

function CompassView() {
  const { value: degree } = useContext(DegreeContext);
  const anim = useMemo(() => Animation.bouncy(), []);

  return (
    <ZStack
      rotationEffect={-degree}
      animation={{
        animation: anim,
        value: degree,
      }}>
      <CompassCompView
        padding={{ top: true, bottom: true, leading: 8, trailing: 8 }}
        foregroundStyle={"secondaryLabel"}
      />
    </ZStack>
  );
}

function PointerView() {
  const lineWidth = 1.1;
  const lineColor = "systemRed";
  return (
    <>
      <Rectangle foregroundStyle={lineColor} frame={{ height: lineWidth }} />
      <Rectangle foregroundStyle={lineColor} frame={{ width: lineWidth }} />
    </>
  );
}
