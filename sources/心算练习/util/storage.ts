// --- Type --- //

export type ProfileProp = {
  operations: OperationItem[];
  digits: DigitItem[];
};

type OperationItem = {
  label: string;
  enabled: boolean;
};

type DigitItem = {
  label: string;
  value: number;
};

const StorageKey = "Setting";
export function writeProfile(profile: ProfileProp) {
  Storage.set(StorageKey, profile);
}
export function readProfile(): ProfileProp {
  return (
    Storage.get(StorageKey) || {
      operations: [
        { label: "加", enabled: true },
        { label: "减", enabled: true },
        { label: "乘", enabled: false },
        { label: "除", enabled: false },
      ],
      digits: [
        { label: "1", value: 2 },
        { label: "2", value: 2 },
      ],
    }
  );
}
