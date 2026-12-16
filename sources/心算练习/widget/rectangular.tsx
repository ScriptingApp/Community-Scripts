import { Divider, Spacer, Text, VStack, HStack } from "scripting";
import { ReloadButton } from "./comp/reload";
import { IsAnswerButton } from "./comp/answer";

export function View({
  question,
  answer,
}: {
  question: string;
  answer: number;
}) {
  return (
    <VStack>
      <HStack>
        <Text font={"headline"} lineLimit={1}>
          {"每日一题"}
        </Text>
        <Spacer />
        <ReloadButton />
      </HStack>
      <Divider padding={{ top: -4 }} />
      <HStack>
        <Text font={"headline"} bold lineLimit={1}>
          {question}
        </Text>
        <Spacer />
        <IsAnswerButton answer={answer} font={"headline"} />
      </HStack>
      <Spacer />
    </VStack>
  );
}
