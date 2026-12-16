import {
  List,
  NavigationStack,
  ProgressView,
  Section,
  Text,
  HStack,
  Spacer,
  useEffect,
  useState,
  Image,
  Button,
} from "scripting";
import { api } from "../util/api";

export function StopDetailView({
  info,
  stationData,
}: {
  info: any;
  stationData: any;
}) {
  return (
    <NavigationStack>
      <StackView
        info={info}
        stationData={stationData}
        navigationTitle={info.line.name}
        navigationBarTitleDisplayMode={"inline"}
      />
    </NavigationStack>
  );
}

let reverse = false;
function StackView({ info, stationData }: { info: any; stationData: any }) {
  const [data, setData] = useState<any>(null);

  const lid = info.line.lineId;

  const reverseLie = lid.endsWith("-0")
    ? lid.slice(0, -1) + "1"
    : lid.endsWith("-1")
    ? lid.slice(0, -1) + "0"
    : lid;

  // console.log(lid, reverseLie);

  async function fetchData() {
    await api
      .getLineDetail(reverse ? reverseLie : lid, stationData.sId)
      .then((res) => {
        // console.log(JSON.stringify(res));
        setData(res);
      });
  }

  useEffect(() => {
    fetchData();
  }, []);

  if (data === null) return <ProgressView />;

  return (
    <StationView
      data={data}
      stationData={stationData}
      refreshable={() => fetchData()}
      toolbar={{
        topBarTrailing: [
          <Button
            title="反转路线"
            systemImage={"arrow.left.arrow.right"}
            disabled={reverseLie === lid}
            action={() => {
              reverse = !reverse;
              setData(null);
              fetchData();
            }}
          />,
        ],
      }}
    />
  );
}

function StationView({ data, stationData }: { data: any; stationData: any }) {
  return (
    <List>
      <Section title={"车站列表"}>
        {data.stations.map((info: any) => (
          <StationItemView
            bus={data.buses}
            info={info}
            stationData={stationData}
          />
        ))}
      </Section>
    </List>
  );
}

function StationItemView({
  bus,
  info,
  stationData,
}: {
  bus: any;
  info: any;
  stationData: any;
}) {
  const matchedBus = bus.filter(
    (b: any) => b.travels.length > 0 && b.order === info.order
  );

  return (
    <HStack>
      <Text
        foregroundStyle={
          stationData.sId === info.sId ? "accentColor" : undefined
        }>
        {info.sn}
      </Text>
      {matchedBus.length > 0 ? <Spacer /> : null}
      {matchedBus.map(() => {
        return (
          <Image
            systemName={"arrowshape.down.fill"}
            foregroundStyle={"accentColor"}
          />
        );
      })}
    </HStack>
  );
}
