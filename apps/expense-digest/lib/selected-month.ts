import "server-only";
import { getMonthsWithData } from "./db";
import { parseMonth, thisMonth, type Month } from "./months";

/** The month from ?month=, else the latest month with data, else this month. Plus the list for the picker. */
export async function selectedMonth(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const [params, available] = await Promise.all([searchParams, getMonthsWithData()]);
  const requested = typeof params.month === "string" ? parseMonth(params.month) : null;
  const month: Month = requested ?? (available[0] ? parseMonth(available[0])! : thisMonth());
  const options = [...new Set([month.key, ...available])].sort().reverse();
  return { month, options, hasData: available.length > 0 };
}
