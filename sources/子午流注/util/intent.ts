export class IntentStorage {
  private static KEY = "intent";

  static get(): boolean {
    return Storage.get(IntentStorage.KEY) || false;
  }

  static set(d: boolean): void {
    Storage.set(IntentStorage.KEY, d);
  }
}