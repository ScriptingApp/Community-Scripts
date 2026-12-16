import { Widget, Text } from "scripting";
import { readQuestion } from "./widget/util/question";

import { View as SystemSmallView } from "./widget/small";
import { View as SystemMediumView } from "./widget/medium";
import { View as SystemLargeView } from "./widget/large";
import { View as RectangularView } from "./widget/rectangular";

(async () => {
  let { answer, question } = readQuestion();

  switch (Widget.family) {
    case "systemSmall": {
      Widget.present(<SystemSmallView question={question} answer={answer} />);
      break;
    }
    case "systemMedium": {
      Widget.present(<SystemMediumView question={question} answer={answer} />);
      break;
    }
    case "systemLarge": {
      Widget.present(<SystemLargeView question={question} answer={answer} />);
      break;
    }
    case "accessoryRectangular": {
      Widget.present(<RectangularView question={question} answer={answer} />);
      break;
    }
    default:
      throw new Error("未适配的尺寸");
  }
})().catch((e) => {
  Widget.present(<Text>{String(e)}</Text>);
});
