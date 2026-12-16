import {
  Button,
  HStack,
  Image,
  ProgressView,
  Spacer,
  Text,
  VStack,
  useState,
} from "scripting";
import { insert } from "../../util/func";
import { ai } from "../../util/ai";

const iconSize = 20;

export function SelectedButton_3({
  des,
  icon,
  title,
  prompt,
}: {
  des: string;
  icon: string;
  title: string;
  prompt: string;
}) {
  const [loading, setLoading] = useState(false);
  const [isPresented, setIsPresented] = useState(false);

  return (
    <Button
      popover={{
        isPresented: isPresented,
        onChanged: setIsPresented,
        presentationCompactAdaptation: "popover",
        content: <Text padding>{des}</Text>,
        arrowEdge: "bottom",
      }}
      foregroundStyle={{
        light: "darkText",
        dark: "lightText",
      }}
      disabled={loading}
      action={async () => {
        setLoading(true);

        const selectedText = await CustomKeyboard.selectedText;
        if (selectedText) {
          const result = await ai(prompt + selectedText);
          insert(result);
        } else {
          setIsPresented(true);
        }

        setLoading(false);
      }}>
      <VStack>
        {loading ? (
          <ProgressView gaugeStyle={"circular"} frame={{ height: iconSize }} />
        ) : (
          <Image systemName={icon} frame={{ height: iconSize }} />
        )}
        <TitleView
          title={title}
          font={"caption"}
          fontWeight={"medium"}
          padding={{ top: -2 }}
        />
      </VStack>
    </Button>
  );
}

function TitleView({ title }: { title: string }) {
  return (
    <HStack>
      <Spacer />
      <Text>{title}</Text>
      <Spacer />
    </HStack>
  );
}
