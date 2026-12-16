const StorageKey = "question";
export function writeQuestion(data: any) {
  Storage.set(StorageKey, data);
}
export function readQuestion(): any {
  return Storage.get(StorageKey) || { answer: 2, question: "1 + 1" };
}
