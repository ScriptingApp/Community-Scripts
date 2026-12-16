const storageKey = "data";

export type StorageData = StorageDataItem[];
export type StorageDataItem = {
  title: string;
  content: string;
};

export function getStorage(): StorageData {
  return (
    Storage.get(storageKey) ?? [
      {
        title: "使用教程",
        content:
          "在当前脚本自定义模版后，可在 Scripting 键盘快捷粘贴",
      },
    ]
  );
}

export function setStorage(data: StorageData) {
  Storage.set(storageKey, data);
}
