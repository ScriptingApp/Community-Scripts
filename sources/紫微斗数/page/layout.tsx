import { Divider, VStack, HStack, Rectangle, ZStack, useContext } from "scripting";
import { PalaceTextView } from "./data";
import { BackgroundView } from "./background";
import { BackgroundContext, BackgroundProvider } from "./ctx/background";
import { DataContext } from "./ctx/data";
import { MessageBaziView } from "./message";
import { DataProvider } from "./ctx/data";
import { MessagePickerView } from "./message";

// 宫位布局
// [3, 4, 5, 6],
// [2, _, _, 7],
// [1, _, _, 8],
// [0, 11, 10, 9],

export function LayoutView() {
  return (
    <DataProvider>
      <VStack>
        <PalaceLayoutView />
        <Divider />
        <MessagePickerView />
      </VStack>
    </DataProvider>
  );
}

function PalaceLayoutView() {
  return (
    <BackgroundProvider>
      <VStack>
        <HStack>
          <PalaceView index={3} />
          <PalaceView index={4} />
          <PalaceView index={5} />
          <PalaceView index={6} />
        </HStack>
        <HStack overlay={<MessageBaziView />}>
          <PalaceView index={2} />
          <Rectangle hidden={true} />
          <Rectangle hidden={true} />
          <PalaceView index={7} />
        </HStack>
        <HStack>
          <PalaceView index={1} />
          <Rectangle hidden={true} />
          <Rectangle hidden={true} />
          <PalaceView index={8} />
        </HStack>
        <HStack>
          <PalaceView index={0} />
          <PalaceView index={11} />
          <PalaceView index={10} />
          <PalaceView index={9} />
        </HStack>
      </VStack>
    </BackgroundProvider>
  );
}

// --- Palace Components --- //

function PalaceView({ index }: { index: number }) {
  const bgIdx = useContext(BackgroundContext);
  return (
    <ZStack
      onTapGesture={() => {
        if (bgIdx.value !== index) bgIdx.setValue(index);
      }}>
      <PalaceBackground index={index} />
      <PalaceContent index={index} />
    </ZStack>
  );
}

function PalaceContent({ index }: { index: number }) {
  const { value } = useContext(DataContext);
  return <PalaceTextView palace={value.palaces[index] || {}} />;
}

function PalaceBackground({ index }: { index: number }) {
  const { value } = useContext(BackgroundContext);
  return <BackgroundView isHighLight={highlightMatrix[value][index]} />;
}

// 三方四正
const highlightMatrix: (true | false | null)[][] = [
  [true, null, null, null, false, null, false, null, false, null, null, null],
  [null, true, null, null, null, false, null, false, null, false, null, null],
  [null, null, true, null, null, null, false, null, false, null, false, null],
  [null, null, null, true, null, null, null, false, null, false, null, false],
  [false, null, null, null, true, null, null, null, false, null, false, null],
  [null, false, null, null, null, true, null, null, null, false, null, false],
  [false, null, false, null, null, null, true, null, null, null, false, null],
  [null, false, null, false, null, null, null, true, null, null, null, false],
  [false, null, false, null, false, null, null, null, true, null, null, null],
  [null, false, null, false, null, false, null, null, null, true, null, null],
  [null, null, false, null, false, null, false, null, null, null, true, null],
  [null, null, null, false, null, false, null, false, null, null, null, true],
];
