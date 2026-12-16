import {
  Circle,
  Divider,
  Font,
  HStack,
  Link,
  Spacer,
  Text,
  VStack,
} from "scripting";
import { ReloadButton } from "./comp/reloadButton";
import { formatRMB } from "../util/format";

export function View({ data }: { data: any }) {
  function TitieView() {
    return (
      <HStack>
        <Text font={"headline"}>{data.lotteryName}</Text>
        <Text foregroundStyle={"secondaryLabel"}>{data.issue.slice(4)}期</Text>
        <Text foregroundStyle={"secondaryLabel"}>{data.frequency}</Text>
        <Spacer />
        <ReloadButton frame={{ height: 2 }} />
      </HStack>
    );
  }

  function GraphView() {
    const circleSize = data.lotteryName === "快乐8" ? 21 : 32;
    const fontSize: Font =
      data.lotteryName === "快乐8" ? "subheadline" : "headline";

    const list = data.firstNumbers.split(",");
    return (
      <VStack frame={{ height: 2 }}>
        <HStack>
          <Spacer />
          {list.slice(0, 10).map((i: any) => {
            return (
              <Circle
                fill={"systemOrange"}
                frame={{
                  height: circleSize,
                  width: circleSize,
                }}
                overlay={
                  <Text font={fontSize} fontWidth={"compressed"}>
                    {i}
                  </Text>
                }
              />
            );
          })}
          <Spacer />
        </HStack>
        <HStack>
          <Spacer />
          {list.slice(10, 20).map((i: any) => {
            return (
              <Circle
                fill={"systemOrange"}
                frame={{
                  height: circleSize,
                  width: circleSize,
                }}
                overlay={
                  <Text font={fontSize} fontWidth={"compressed"}>
                    {i}
                  </Text>
                }
              />
            );
          })}
          <Spacer />
        </HStack>
      </VStack>
    );
  }

  function MessageView() {
    return (
      <HStack font={"subheadline"}>
        <Text foregroundStyle={"systemRed"}>{"奖池"}</Text>
        <Text foregroundStyle={"secondaryLabel"}>
          {formatRMB(data.poolAmount)}
        </Text>
        <Spacer />
        <Text foregroundStyle={"secondaryLabel"}>{data.openTime}</Text>
        <Text foregroundStyle={"systemRed"}>{"开奖"}</Text>
      </HStack>
    );
  }

  return (
    <Link url={data.openUrl} buttonStyle={"plain"}>
      <VStack padding alignment={"leading"}>
        <TitieView />
        <Spacer />
        <GraphView />
        <Spacer />
        <Divider />
        <MessageView />
      </VStack>
    </Link>
  );
}
