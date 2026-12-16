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
    <VStack padding>
      <HStack>
        <Text font={"title2"} lineLimit={1}>
          {"每日一题"}
        </Text>
        <Spacer />
        <ReloadButton />
      </HStack>
      <Divider padding={{ top: -4 }} />
      <Spacer />
      <Text font={"largeTitle"} bold lineLimit={1}>
        {question}
      </Text>
      <Spacer />
      <IsAnswerButton answer={answer} font={"largeTitle"} />
      <Spacer />
    </VStack>
  );
}
