import {
  Button,
  Circle,
  Divider,
  HStack,
  Image,
  Link,
  Spacer,
  Text,
  VStack,
  ZStack,
  Rectangle,
} from "scripting";
import { RefreshIntent } from "../app_intents";

export function View({
  list,
  url,
  result,
  status,
}: {
  list: string[];
  url: string;
  result: number;
  status: boolean;
}) {
  const offset = 2;

  return (
    <ZStack padding>
      <LinkView
        list={list}
        padding={2}
        url={url}
        result={result}
        status={status}
      />
      <VStack>
        <HStack>
          <Text
            font={10}
            frame={{ width: 20 }}
            fontWeight={"medium"}
            foregroundStyle={"rgba(233, 123, 199,1)"}
            offset={{ x: -offset, y: -offset }}>
            今日飞机
          </Text>
          <Spacer />
          <Button
            intent={RefreshIntent(undefined)}
            buttonStyle={"plain"}
            foregroundStyle={"accentColor"}
            // buttonBorderShape={}
            offset={{ x: offset, y: -offset }}>
            <Image systemName={status ? "stop.fill" : "play.fill"} />
          </Button>
        </HStack>
        <Spacer />
      </VStack>
      <VStack>
        <Spacer />
        <Image
          systemName={"arrowtriangle.up.fill"}
          foregroundStyle={"systemOrange"}
          //   font={15}
          frame={{ width: 8, height: 12 }}
          resizable
          offset={{
            x: 0,
            y: 4,
          }}
        />
      </VStack>
    </ZStack>
  );
}

function WheelView({
  list,
  status,
  result,
}: {
  list: string[];
  status: boolean;
  result: number;
}) {
  const d = 360 / list.length;

  return (
    <ZStack clockHandRotationEffect={status ? 1 : undefined}>
      <Circle fill={"secondarySystemBackground"} />
      {list.map((item, idx) => {
        const degree = (idx + ((list.length / 2) % 2 === 0 ? 0.5 : 0)) * d;
        return (
          <>
            <Text
              foregroundStyle={"secondaryLabel"}
              offset={{ x: 0, y: 40 }}
              rotationEffect={(result + idx) * d}
              font={12}
              frame={{ width: 12 }}>
              {item}
            </Text>
            <VStack spacing={0}>
              <HStack>
                <Divider
                  rotationEffect={{
                    degrees: degree,
                    anchor: "bottom",
                  }}
                />
              </HStack>
              <Rectangle opacity={0} rotationEffect={degree} />
            </VStack>
          </>
        );
      })}
    </ZStack>
  );
}

function LinkView({
  list,
  url,
  result,
  status,
}: {
  list: string[];
  url: string;
  result: number;
  status: boolean;
}) {
  if (url !== "") {
    // console.log(url);
    return (
      <Link url={url}>
        <WheelView list={list} status={status} padding={2} result={result} />
      </Link>
    );
  }

  return <WheelView list={list} status={status} padding={2} result={result} />;
}
