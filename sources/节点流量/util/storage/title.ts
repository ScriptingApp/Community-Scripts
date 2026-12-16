const key = "title";

export function getTitle(): string {
  return Storage.get(key) || "";
}

export function setTitle(value: string) {
  return Storage.set(key, value);
}
