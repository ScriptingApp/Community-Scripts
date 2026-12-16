import {
  HStack,
  VStack,
  Text,
  Spacer,
  Link,
  Color,
  RoundedRectangle,
  // LazyVGrid,
  Grid,
  GridRow,
} from "scripting";
import { formatDistance } from "../../util/format";
import { openUrl } from "../../util/const";

export function ContentView({ stationData, length }: { stationData: any; length: number }) {
  const lines = stationData.lines
    .sort((a: any, b: any) => {
      return (
        (a.stnStates?.[0]?.distanceToDest ?? Infinity) -
        (b.stnStates?.[0]?.distanceToDest ?? Infinity)
      );
    })
    .slice(0, length);

  // 2 个 item 时，使用 VStack 布局，提高性能
  if (length === 2) {
    return (
      <>
        {lines.map((i: any) => (
          <BusView info={i} />
        ))}
      </>
    );
  } else {
    // return (
    //   <LazyVGrid
    //     columns={[
    //       {
    //         size: { type: "adaptive", min: 140 },
    //       },
    //     ]}
    //     alignment="leading">
    //     {lines.map((i: any) => (
    //       <BusView info={i} />
    //     ))}
    //   </LazyVGrid>
    // );

    const rows: any[][] = [];
    for (let i = 0; i < length; i += 2) {
      rows.push(lines.slice(i, i + 2));
    }

    return (
      <Grid alignment="center">
        {rows.map((row, idx) => (
          <GridRow key={idx} alignment="center">
            {row.map((item: any, jdx: number) => (
              <BusView key={jdx} info={item} />
            ))}
          </GridRow>
        ))}
      </Grid>
    );
  }
}

function BusView({ info }: { info: any }) {
  // console.log(info);

  const mainColor: Color = "systemTeal";

  return (
    <Link url={openUrl} buttonStyle={"plain"} frame={{ maxHeight: 33 }}>
      <HStack
        background={{
          color: mainColor,
          opacity: 0.13,
        }}
        clipShape={{
          type: "rect",
          cornerRadius: 4,
        }}>
        <RoundedRectangle
          cornerRadius={4}
          frame={{ width: 2.4 }}
          fill={{
            color: mainColor,
            opacity: 0.94,
          }}
          padding={{
            leading: 3,
            trailing: -3,
            top: 3,
            bottom: 3,
          }}
        />
        <VStack alignment={"leading"} lineLimit={1} padding={{ leading: -2, trailing: 3 }}>
          <HStack font={"subheadline"}>
            <Text
              fontWeight={"medium"}
              foregroundStyle={{
                color: mainColor,
                opacity: 0.94,
              }}>
              {info.line.name}
            </Text>
            <Spacer />
            <Text
              font={"caption2"}
              fontWeight={"medium"}
              foregroundStyle={{
                color: mainColor,
                opacity: 0.78,
              }}>
              {info?.line?.desc || formatDistance(info.stnStates[0].distanceToDest)}
            </Text>
          </HStack>
          <Text
            padding={{ top: -9, bottom: 2 }}
            font={"caption2"}
            fontWeight={"medium"}
            foregroundStyle={{
              color: mainColor,
              opacity: 0.54,
            }}>
            {info.line.endSn}
          </Text>
        </VStack>
      </HStack>
    </Link>
  );
}
