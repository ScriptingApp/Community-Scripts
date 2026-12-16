import {
  Button,
  HStack,
  Image,
  List,
  Navigation,
  NavigationLink,
  NavigationStack,
  ProgressView,
  Section,
  Spacer,
  Text,
  useEffect,
  useState,
} from "scripting";
import { api } from "../util/api";
import { formatDistance } from "../util/format";
import { StopDetailView } from "./detail";

export function View() {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <StackView
        navigationTitle={"公交"}
        navigationBarTitleDisplayMode={"inline"}
        toolbar={{
          topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
        }}
      />
    </NavigationStack>
  );
}

function StackView() {
  const [data, setData] = useState<any>(undefined);

  async function fetchData() {
    await api.getNearStop().then(setData);
  }

  useEffect(() => {
    api.init().then(fetchData);
  }, []);

  if (data === undefined) return <ProgressView />;

  return <ContentView data={data} />;
}

function ContentView({ data }: { data: any }) {
  const [index, setIndex] = useState<number>(0);
  const [content, setContent] = useState<any>(undefined);

  async function fetchData() {
    await api
      .getLineRealInfo(
        data.nearSts[index].lines
          .map((i: any) => {
            return `${i.line.lineId},${i.targetStation.sId},,${i.targetStation.order};`;
          })
          .join("")
      )
      .then(setContent);
  }

  useEffect(() => {
    setContent(undefined);
    fetchData();
  }, [index]);

  return (
    <List
      refreshable={fetchData}
      toolbar={{
        topBarTrailing: [
          <Button
            title={"切换站点"}
            systemImage={"location.fill"}
            action={async () => {
              await Navigation.present({
                element: <SelectStationView stations={data.nearSts} index={index} />,
              }).then((res) => res != null && setIndex(res));
            }}
          />,
        ],
      }}>
      {content === null ? (
        <UnsupportView />
      ) : (
        <SupportView content={content} data={data} index={index} />
      )}
    </List>
  );
}

function UnsupportView() {
  return (
    <Section title={"当前地区"}>
      <Text>暂不支持</Text>
    </Section>
  );
}

function SupportView({ content, data, index }: { content: any; data: any; index: number }) {
  function StopView({ info }: { info: any }) {
    return (
      <NavigationLink destination={<StopDetailView info={info} stationData={data} />}>
        <HStack>
          <Text>{info.line.name}</Text>
          <Spacer />
          <Text foregroundStyle={"secondaryLabel"}>
            {info.buses.length === 0
              ? info?.line?.desc
              : formatDistance(info.buses[0].distanceToTgt)}
          </Text>
        </HStack>
      </NavigationLink>
    );
  }

  return (
    <Section
      header={
        <HStack>
          <Text>{data.nearSts[index].sn}</Text>
          <Spacer />
          <Text>{formatDistance(data.nearSts[index].distance)}</Text>
        </HStack>
      }>
      {content === undefined ? (
        <ProgressView key={UUID.string()} progressViewStyle={"circular"} />
      ) : (
        <>
          {content.lines
            // .sort((a: any, b: any) => {
            //   return (
            //     (a.stnStates?.[0]?.distanceToDest ?? Infinity) -
            //     (b.stnStates?.[0]?.distanceToDest ?? Infinity)
            //   );
            // })
            .map((info: any) => (
              <StopView info={info} />
            ))}
        </>
      )}
    </Section>
  );
}

function SelectStationView({ stations, index }: { stations: any; index: number }) {
  const dismiss = Navigation.useDismiss();
  return (
    <NavigationStack>
      <List
        navigationTitle={"选择站点"}
        navigationBarTitleDisplayMode={"inline"}
        toolbar={{
          topBarLeading: [<Button title="关闭" systemImage={"xmark"} action={dismiss} />],
        }}>
        {stations.map((station: any, idx: number) => (
          <Button action={() => dismiss(idx)} buttonStyle={"plain"}>
            <HStack contentShape={"rect"}>
              <Text>{station.sn}</Text>
              <Spacer />
              {idx === index ? (
                <Image
                  systemName={"checkmark"}
                  foregroundStyle={"accentColor"}
                  fontWeight={"medium"}
                />
              ) : null}
            </HStack>
          </Button>
        ))}
      </List>
    </NavigationStack>
  );
}
