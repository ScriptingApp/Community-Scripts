import { Button, Path } from "scripting";
import { ffmpeg } from "../util/class";

export function View() {
  return <Button title={"音频"} systemImage={"music.note"} action={run} />;
}

async function run() {
  const [path] = await DocumentPicker.pickFiles();
  if (!path) return;

  // get args
  let outputName = "";
  while (Path.extname(outputName) === "") {
    outputName =
      (await Dialog.prompt({
        title: "输出文件名(带后缀)",
        defaultValue: Path.basename(path),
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
  file = await ffmpeg.transcode(path, Path.extname(outputName), false);
  if (!file) Dialog.alert("转码失败");
}
