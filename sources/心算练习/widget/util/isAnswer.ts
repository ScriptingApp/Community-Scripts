const StorageKey = "isAnswer";
export function writeIsAnswer(profile: boolean) {
  Storage.set(StorageKey, profile);
}
export function readIsAnswer(): boolean {
  return Storage.get(StorageKey) || false;
}
