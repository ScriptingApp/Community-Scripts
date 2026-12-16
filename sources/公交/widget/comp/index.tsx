import { VStack, Spacer } from "scripting";
import { TitleView, UnsupportedTitleView } from "./title";
import { ContentView } from "./content";

export function CommonView({ data, length }: { data: any; length: number }) {
  if (data === null) {
    return (
      <VStack padding alignment={"leading"}>
        <UnsupportedTitleView />
        <Spacer />
      </VStack>
    );
  } else {
    const stationData = data.nearSts[0];

    return (
      <VStack padding alignment={"leading"}>
        <TitleView stationData={stationData} />
        <ContentView stationData={stationData} length={length} />
        <Spacer />
      </VStack>
    );
  }
}
