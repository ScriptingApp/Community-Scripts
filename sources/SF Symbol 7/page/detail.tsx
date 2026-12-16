import {
  Button,
  Text,
  List,
  HStack,
  Image,
  Spacer,
  Section,
  SymbolRenderingMode,
  VStack,
  useState,
  useContext,
  useSelector,
} from "scripting";
import { PlayContext, PlayProvider, PlayButtonView } from "./ctx/play";
import { GlobalContext, GlobalProvider } from "./ctx/global";
import { EffectSettingView } from "./comp/effect";
import { FontWeightSettingView } from "./comp/fontWeight";
import { VariantSettingView } from "./comp/variant";
import { FontSettingView } from "./comp/font";

export function DetailView({ symbol }: { symbol: string }) {
  return (
    <List navigationTitle={"详情"} navigationBarTitleDisplayMode={"inline"}>
      <SettingView symbol={symbol} />
      <Section
        title={"符号名称"}
        // header={
        //   <HStack>
        //     <Text>符号名称</Text>
        //     <Spacer />
        //     <CopyButton text={symbol} />
        //   </HStack>
        // }
      >
        {/* <Text>{symbol}</Text> */}
        <HStack>
          <Text>{symbol}</Text>
          <Spacer />
          <CopyButton content={symbol} />
        </HStack>
      </Section>
    </List>
  );
}

// 预览区域

function SettingView({ symbol }: { symbol: string }) {
  return (
    <PlayProvider>
      <GlobalProvider>
        <>
          <PreViewLayout symbol={symbol} />

          <Section title={"动画"}>
            <EffectSettingView />
          </Section>

          <Section title={"字体"}>
            <FontSettingView />
            <FontWeightSettingView />
          </Section>

          <Section title={"变体"}>
            <VariantSettingView />
          </Section>
        </>
      </GlobalProvider>
    </PlayProvider>
  );
}

function PreViewLayout({ symbol }: { symbol: string }) {
  return (
    <Section
      header={
        <HStack>
          <Text>预览</Text>
          <Spacer />
          <PlayButtonView />
        </HStack>
      }>
      <HStack>
        <Spacer />
        <PreViewItem type="monochrome" typeName="单色" symbol={symbol} />
        <Spacer />
        <PreViewItem type="hierarchical" typeName="层次" symbol={symbol} />
        <Spacer />
        <PreViewItem type="multicolor" typeName="内置" symbol={symbol} />
        <Spacer />
      </HStack>
    </Section>
  );
}

function PreViewItem({
  symbol,
  type,
  typeName,
}: {
  symbol: string;
  type: SymbolRenderingMode;
  typeName: string;
}) {
  return (
    <VStack>
      <SymbolView type={type} symbol={symbol} />
      <Text font={"caption"} foregroundStyle={"secondaryLabel"}>
        {typeName}
      </Text>
    </VStack>
  );
}

function SymbolView({ type, symbol }: { type: SymbolRenderingMode; symbol: string }) {
  const { value: play } = useContext(PlayContext);
  const { value } = useContext(GlobalContext);

  const frameSize = 42;

  return (
    <Image
      font={value.font}
      frame={{ width: frameSize, height: frameSize }}
      systemName={symbol}
      symbolRenderingMode={type}
      fontWeight={value.fontWeight}
      symbolVariant={value.variant}
      symbolEffect={{
        effect: value.effect,
        value: play,
      }}
    />
  );
}

function CopyButton({ content }: { content: string }) {
  const [isCopied, setIsCopied] = useState(false);
  return (
    <Button
      action={async () => {
        await Pasteboard.setString(content);
        setIsCopied(true);
        setTimeout(() => {
          setIsCopied(false);
        }, 800);
      }}>
      <Image
        // font={"callout"}
        fontWeight={"medium"}
        frame={{ height: 2, width: 24 }}
        contentTransition={"symbolEffect"}
        systemName={isCopied ? "checkmark" : "doc.on.doc"}
      />
    </Button>
  );
}
