export function formatDistance(distance: number) {
  // console.log("distance", distance);

  return distance === 0
    ? "已到站"
    : distance < 1000
    ? String(distance) + "米"
    : String((distance / 1000).toFixed(1)) + "千米";
}

export function formatTime(sec: number): string {
  // console.log("sec", sec);

  return sec === -1 ? "已到站" : String(((sec / 60) | 0) + 1) + "分";
}
