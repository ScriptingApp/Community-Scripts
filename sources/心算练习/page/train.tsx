import {
  List,
  Text,
  Section,
  useState,
  TextField,
  createContext,
  useSelector,
} from "scripting";
import { GenerateQuestion, Question } from "../util/question";

export function View() {
  return <LayoutView />;
}

const QuestionContext = createContext<{
  question: Question;
  setQuestion: (question: Question) => void;
}>();

function QuestionProvider({ children }: { children: JSX.Element }) {
  const [question, setQuestion] = useState(GenerateQuestion());
  return (
    <QuestionContext.Provider
      value={{
        question,
        setQuestion,
      }}>
      {children}
    </QuestionContext.Provider>
  );
}

function LayoutView() {
  return (
    <QuestionProvider>
      <ListView />
    </QuestionProvider>
  );
}

function ListView() {
  const setQuestion = useSelector(QuestionContext, (ctx) => {
    return ctx.setQuestion;
  });

  return (
    <List
      refreshable={async () => {
        setQuestion(GenerateQuestion());
      }}>
      <Section title="题目">
        <QuestionView />
      </Section>
      <Section title="答案">
        <InputView />
      </Section>
    </List>
  );
}

function QuestionView() {
  const question = useSelector(QuestionContext, (ctx) => {
    return ctx.question.question;
  });

  return (
    <Text font={"largeTitle"} fontWeight={"semibold"}>
      {question}
    </Text>
  );
}

function InputView() {
  const { answer, setQuestion } = useSelector(QuestionContext, (ctx) => {
    return {
      answer: ctx.question.answer,
      setQuestion: ctx.setQuestion,
    };
  });

  const [value, setValue] = useState("");
  return (
    <TextField
      autofocus
      keyboardType="numberPad"
      title="请输入答案"
      value={value}
      onChanged={(v) => {
        if (Number(v) === answer) {
          setQuestion(GenerateQuestion());
          setValue("");
        } else {
          setValue(v);
        }
      }}
    />
  );
}
