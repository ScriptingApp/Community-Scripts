import { HStack, List, Image, NavigationLink, Section, Text, useObservable } from "scripting";
import { DetailView } from "./detail";

export function View({ sf_symbol }: { sf_symbol: string[] }) {
  const presented = useObservable<boolean>(false);
  const searchText = useObservable<string>("");
  const appearCount = useObservable<number>(25);

  const list =
    searchText.value === ""
      ? sf_symbol
      : sf_symbol.filter((s) => s.includes(searchText.value.toLowerCase()));

  return (
    <List
      searchable={{
        value: searchText,
        presented: presented,
      }}>
      <Section title={presented.value ? "搜索结果" : "列表"}>
        {list.slice(0, Math.min(appearCount.value, list.length)).map((symbol, idx) => {
          return (
            <AppearView
              key={symbol}
              symbol={symbol}
              onAppear={
                idx === appearCount.value - 6 // 预加载 5 个
                  ? () => {
                      appearCount.setValue(appearCount.value + 50);
                    }
                  : undefined
              }
            />
          );
        })}
      </Section>
    </List>
  );
}

function AppearView({ symbol }: { symbol: string }) {
  return (
    <NavigationLink destination={<DetailView symbol={symbol} />}>
      <HStack>
        <Image
          systemName={symbol}
          frame={{ width: 24, height: 24 }}
          // foregroundStyle={"accentColor"}
          symbolRenderingMode={"hierarchical"}
        />
        <Text>{symbol}</Text>
      </HStack>
    </NavigationLink>
  );
}
