export function formatBytes(bytes: number): { value: number; unit: string } {
  if (bytes === 0) return { value: 0, unit: "KB" };
  const units = ["KB", "MB", "GB", "TB"];
  let i = 0;
  for (; bytes >= 1024; i++) bytes /= 1024;
  return { value: +bytes.toFixed(2), unit: units[i] };
}
