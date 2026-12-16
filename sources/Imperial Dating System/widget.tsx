// widget.tsx
import { VStack, Text, Widget } from 'scripting'

/**
 * Warhammer 40k Imperial Date converter (Official Lexicanum specification).
 *
 * 输出格式示例：
 * - "0123025.M3"  => 校验位 0，年份进度 123，年份 025，第3千年
 * - "3856999.M41" => 校验位 3，年份进度 856，年份 999，第41千年
 *
 * 官方规范说明：
 * - 格式：[Check][Year Fraction][Year].[Millennium]
 * - Year Fraction 计算：(Julian Day × 24 + Hour) × 0.11407955，向下取整到 [000,999]
 * - Year：千年内年份，000-999（如 2025 -> 025，2000 -> 000）
 * - Millennium：第几个千年（如 2025 -> M3）
 * - Check：0-9，表示与Terra时间的准确度（0最准确，9最不准确）
 */

export interface ImperialDateOptions {
  /** 校验位(0-9)，默认 0 */
  check?: number;
  /** 使用 UTC 还是本地时间，默认 true(UTC) */
  useUTC?: boolean;
}

export interface ImperialDateParts {
  check: number; // 0-9 校验位
  yearFraction: number; // 000-999 年份进度
  year: number; // 000-999 千年内年份
  millennium: number; // >=1 第几个千年（M 值）
}

function pad3(n: number): string {
  const s = Math.trunc(Math.abs(n)).toString();
  return s.length >= 3 ? s : ("000" + s).slice(-3);
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * 计算 Julian Day (一年中的第几天，1-365/366)
 * 注意：根据官方示例，7月18日被认为是第200天
 */
function getJulianDay(date: Date, useUTC: boolean): number {
  const year = useUTC ? date.getUTCFullYear() : date.getFullYear();
  const month = useUTC ? date.getUTCMonth() : date.getMonth(); // 0-based
  const day = useUTC ? date.getUTCDate() : date.getDate();

  // 使用标准Julian Day计算方式，但调整以匹配官方示例
  const start = useUTC
    ? new Date(Date.UTC(year, 0, 0, 0, 0, 0, 0)) // 从12月31日开始计算
    : new Date(year, 0, 0, 0, 0, 0, 0);
  const current = useUTC
    ? new Date(Date.UTC(year, month, day, 0, 0, 0, 0))
    : new Date(year, month, day, 0, 0, 0, 0);

  const daysDiff = Math.floor(
    (current.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)
  );
  return daysDiff + 1; // 1-based：这样 7 月 18 日会是第 200 天
}

/**
 * 根据官方规范计算 Year Fraction [000,999]
 * 公式：(Julian Day × 24 + Hour) × 0.11407955，向下取整
 */
function calcYearFraction(date: Date, useUTC: boolean): number {
  const julianDay = getJulianDay(date, useUTC);
  const hour = useUTC ? date.getUTCHours() : date.getHours();

  // 官方Makr常数：0.11407955
  const MAKR_CONSTANT = 0.11407955;
  const determinedHour = julianDay * 24 + hour;
  let fraction = Math.floor(determinedHour * MAKR_CONSTANT);

  // 边界检查
  if (!Number.isFinite(fraction)) fraction = 0;
  if (fraction < 0) fraction = 0;
  if (fraction > 999) fraction = 999;

  return fraction;
}

/**
 * 将 JS 日期转为战锤 40k 的帝国纪年(Imperial Date)各个部分。
 */
export function toImperialDateParts(
  input?: Date | string | number,
  options?: Pick<ImperialDateOptions, "useUTC" | "check">
): ImperialDateParts {
  const useUTC = options?.useUTC ?? true;
  const checkRaw = options?.check ?? 0;
  const check = Math.min(9, Math.max(0, Math.trunc(checkRaw)));

  const date =
    input instanceof Date
      ? new Date(input.getTime())
      : input != null
      ? new Date(input)
      : new Date();
  if (isNaN(date.getTime())) throw new Error("Invalid date input");

  const fullYear = useUTC ? date.getUTCFullYear() : date.getFullYear();
  const millennium = Math.floor((fullYear - 1) / 1000) + 1;
  let year = fullYear % 1000;
  if (year < 0) year += 1000; // 极端历史年份支持

  const yearFraction = calcYearFraction(date, useUTC);

  return { check, yearFraction, year, millennium };
}

/**
 * 将日期格式化为帝国纪年字符串。
 * 输出格式：官方标准格式 "0123456.M41"
 */
export function toImperialDate(
  input?: Date | string | number,
  options?: ImperialDateOptions
): string {
  const parts = toImperialDateParts(input, {
    useUTC: options?.useUTC,
    check: options?.check,
  });

  // 按照官方格式：[Check][YearFraction][Year].M[Millennium]
  const checkStr = String(parts.check);
  const yearFractionStr = pad3(parts.yearFraction);
  const yearStr = pad3(parts.year);

  return `${checkStr}${yearFractionStr}${yearStr}.M${parts.millennium}`;
}

function MyWidgetView() {
  return (
    <VStack>
      <Text>{toImperialDate(new Date(), { check: 0, useUTC: true })}</Text>
    </VStack>
  )
}

Widget.present(<MyWidgetView />)