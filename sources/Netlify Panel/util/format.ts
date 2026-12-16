export function formatCredits(credits: number): { value: number; unit: string } {
  if (credits === 0) return { value: 0, unit: "" };
  const units = ["", "K", "M", "G", "T"];
  let i = 0;
  for (; credits >= 1000; i++) credits /= 1000;
  return { value: +credits.toFixed(1), unit: units[i] };
}
