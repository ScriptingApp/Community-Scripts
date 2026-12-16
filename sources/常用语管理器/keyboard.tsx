import { View } from "./keyboard/index";

(async () => {
  // await CustomKeyboard.requestHeight(300);
  await CustomKeyboard.setToolbarVisible(false);
  CustomKeyboard.present(<View />);
})().catch(async (e) => {
  console.log(e);
});
