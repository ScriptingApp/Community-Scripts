const STORAGE_KEY = "status";

type Status = boolean;

export function getStatus() {
  return (Storage.get(STORAGE_KEY) as Status) ?? false;
}

export function setStatus(status: Status) {
  Storage.set(STORAGE_KEY, status);
}
