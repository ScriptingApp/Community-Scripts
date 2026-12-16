export function formatDate(date: Date) {
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function getShichen(h: number) {
  return [
    0, //  0 点 -> 晚子
    1, //  1 点 -> 丑
    1, //  2 点 -> 丑
    2, //  3 点 -> 寅
    2, //  4 点 -> 寅
    3, //  5 点 -> 卯
    3, //  6 点 -> 卯
    4, //  7 点 -> 辰
    4, //  8 点 -> 辰
    5, //  9 点 -> 巳
    5, // 10 点 -> 巳
    6, // 11 点 -> 午
    6, // 12 点 -> 午
    7, // 13 点 -> 未
    7, // 14 点 -> 未
    8, // 15 点 -> 申
    8, // 16 点 -> 申
    9, // 17 点 -> 酉
    9, // 18 点 -> 酉
    10, //19 点 -> 戌
    10, //20 点 -> 戌
    11, //21 点 -> 亥
    11, //22 点 -> 亥
    12, //23 点 -> 早子
  ][h];
}
