import { Path } from "scripting";

class Setting {
  private KEY = "global";
  path: string = Storage.get(this.KEY) || Path.join(FileManager.iCloudDocumentsDirectory, "$music");

  save() {
    Storage.set(this.KEY, this.path);
  }
}

export const setting = new Setting();

export async function readFolder(path: string) {
  try {
    return await FileManager.readDirectory(path);
  } catch {
    await FileManager.createDirectory(path, true);
    return await FileManager.readDirectory(path);
  }
}
