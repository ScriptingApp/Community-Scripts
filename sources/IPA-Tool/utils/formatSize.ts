/**
 * 格式化文件大小
 * @param size 文件大小（字节）
 * @param unit 单位（默认：B）
 * @returns 格式化后的文件大小字符串
 */

const units = ["B", "KB", "MB", "GB", "TB", "PB"] as const;
type SizeUnit = (typeof units)[number];

const formatBytes = (bytes: number, compact: boolean) => {
  let unitIndex = 0;
  while (bytes >= 1024 && unitIndex < units.length - 1) {
    bytes /= 1024;
    unitIndex++;
  }
  const formattedSize =
    bytes < 10
      ? bytes.toFixed(2)
      : bytes < 100
      ? bytes.toFixed(1)
      : Math.round(bytes).toString();
  const unit = units[unitIndex];
  return compact ? `${formattedSize}${unit.charAt(0)}` : `${formattedSize} ${unit}`;
};

export const formatSize = (size: number, unit: SizeUnit = "B") =>
  formatBytes(size * 1024 ** Math.max(0, units.indexOf(unit)), false);

export const formatCompactSize = (bytes: number) => formatBytes(bytes, true);
