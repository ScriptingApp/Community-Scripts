import {
  HStack,
  VStack,
  Text,
  Spacer,
  Link,
  Color,
  Rectangle,
  RoundedRectangle,
  Grid,
  GridRow,
} from "scripting";
import { setting } from "../../util/setting";

export function View({ length }: { length: number }) {
  const lines = setting.list.slice(0, length) as any[];
  while (lines.length < length) lines.push(null);

  // 2 个 item 时，使用 VStack 布局，提高性能
  if (length === 2) {
    return (
      <>
        {lines.map((i: any, idx: number) =>
          i ? (
            <ItemView key={idx} title={i.title} openurl={i.openurl} />
          ) : (
            <Rectangle key={idx} hidden={true} />
          )
        )}
      </>
    );
  } else {
    return (
      <Grid alignment="center">
        {Array.from({ length: length / 2 }).map((_, rowIdx) => (
          <GridRow key={rowIdx} alignment="center">
            {Array.from({ length: 2 }).map((_, colIdx) => {
              const idx = rowIdx * 2 + colIdx;
              const i = lines[idx];
              return i ? (
                <ItemView key={idx} title={i.title} openurl={i.openurl} />
              ) : (
                <Rectangle key={idx} hidden={true} />
              );
            })}
          </GridRow>
        ))}
      </Grid>
    );
  }
}

const mainColor: Color = "systemTeal";

function ItemView({ title, openurl }: { title: string; openurl: string }) {
  return (
    <Link url={openurl} buttonStyle={"plain"} frame={{ maxHeight: 33 }}>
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
              {title}
            </Text>
            <Spacer />
          </HStack>
          <Text
            padding={{ top: -9, bottom: 2 }}
            font={"caption2"}
            fontWeight={"medium"}
            foregroundStyle={{
              color: mainColor,
              opacity: 0.54,
            }}>
            {openurl}
          </Text>
        </VStack>
      </HStack>
    </Link>
  );
}
