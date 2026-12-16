import { Circle, Divider, HStack, Rectangle, Spacer, Text, VStack } from "scripting";
import { layout } from "../util/const";
export function View() {
  return (
    <>
      {[...layout].reverse().map((items, index) => {
        const padding = index * 40;
        return (
          <HStack>
            <Rectangle
              hidden={true}
              frame={{
                width: padding,
              }}
            />
            <Circle
              frame={{ maxWidth: 340 - padding - padding }}
              fill={"tertiarySystemBackground"}
              shadow={{
                color: "systemBackground",
                radius: 6,
              }}
              overlay={
                <>
                  {items.values.map((i, idx) => {
                    return (
                      <>
                        {/* 文字 */}
                        <VStack
                          padding={{ top: 4 }}
                          rotationEffect={idx * (360 / items.values.length)}>
                          <Text
                            frame={{
                              width: index === 0 ? 20 : undefined,
                            }}
                            font={index === 2 ? "title" : index === 1 ? "headline" : "caption2"}>
                            {i}
                          </Text>
                          <Spacer />
                        </VStack>
                        {/* 分割线 */}
                        <VStack
                          spacing={0}
                          rotationEffect={(idx + 0.5) * (360 / items.values.length)}>
                          <HStack>
                            <Divider />
                          </HStack>
                          <Rectangle hidden={true} />
                        </VStack>
                      </>
                    );
                  })}
                </>
              }
            />
            <Rectangle
              hidden={true}
              frame={{
                width: padding,
              }}
            />
          </HStack>
        );
      })}
    </>
  );
}
