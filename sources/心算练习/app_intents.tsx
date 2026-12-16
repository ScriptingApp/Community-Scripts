import { AppIntentManager, AppIntentProtocol, Widget, Script } from "scripting";
import { writeIsAnswer } from "./widget/util/isAnswer";
import { writeQuestion } from "./widget/util/question";
import { GenerateQuestion } from "./util/question";

export const IsAnswerAppIntent = AppIntentManager.register({
  name: Script.name + "IsAnswer",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (isAnswer: boolean) => {
    writeIsAnswer(isAnswer);
    Widget.reloadAll();
  },
});

export const QuestionAppIntent = AppIntentManager.register({
  name: Script.name + "Question",
  protocol: AppIntentProtocol.AppIntent,
  perform: async (params: undefined) => {
    const { answer, question } = GenerateQuestion();
    writeQuestion({ answer, question });
    Widget.reloadAll();
  },
});
