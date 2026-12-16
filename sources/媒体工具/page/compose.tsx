import { Button, Path } from "scripting";
import { ffmpeg } from "../util/class";

export function View() {
  return <Button title={"视频 + 音频"} systemImage={"folder"} action={run} />;
}

async function run() {
  const [videoPath] = await DocumentPicker.pickFiles();
  if (!videoPath) return;
  const [audioPath] = await DocumentPicker.pickFiles();
  if (!audioPath) return;

  // get args
  let outputName = "";
  while (Path.extname(outputName) === "") {
    outputName =
      (await Dialog.prompt({
        title: "输出文件名(带后缀)",
        defaultValue: Path.basename(videoPath),
      })) || "";
    if (!outputName) return;
  }

  // show progress
  let file: any;
  console.present().then(async () => {
    if (file) {
      const path = await DocumentPicker.pickDirectory();
      if (!path) return;
      await FileManager.writeAsData(Path.join(path, outputName), file);
    }
  });

  // run
  console.clear();
  file = await ffmpeg.compose(videoPath, audioPath, outputName);
  if (!file) Dialog.alert("转码失败");
}
