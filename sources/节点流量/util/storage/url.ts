const key = "url";

export function getUrl(): string {
  return Storage.get(key) || "";
}

export function setUrl(value: string) {
  return Storage.set(key, value);
}
