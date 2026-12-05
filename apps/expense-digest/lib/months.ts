const TZ = "Australia/Sydney";

export interface Month {
  key: string; // "2026-10"
  label: string; // "October 2026"
  short: string; // "Oct"
  start: string; // "2026-10-01"
  end: string; // "2026-10-31"
}

export function month(year: number, monthIndex: number): Month {
  // monthIndex may be negative / >11; Date.UTC normalises it
  const d = new Date(Date.UTC(year, monthIndex, 1));
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const mm = String(m + 1).padStart(2, "0");
  return {
    key: `${y}-${mm}`,
    label: d.toLocaleString("en-AU", { month: "long", year: "numeric", timeZone: "UTC" }),
    short: d.toLocaleString("en-AU", { month: "short", timeZone: "UTC" }),
    start: `${y}-${mm}-01`,
    end: `${y}-${mm}-${String(last).padStart(2, "0")}`,
  };
}

export function parseMonth(key: string): Month | null {
  const match = /^(\d{4})-(\d{2})$/.exec(key ?? "");
  if (!match || +match[2] < 1 || +match[2] > 12) return null;
  return month(+match[1], +match[2] - 1);
}

/** `n` months before (negative) or after the given month. */
export function shift(m: Month, n: number): Month {
  const [y, mm] = m.key.split("-").map(Number);
  return month(y, mm - 1 + n);
}

/** The current month in Sydney time. */
export function thisMonth(now = new Date()): Month {
  const [y, m] = now
    .toLocaleDateString("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit" })
    .split("-")
    .map(Number);
  return month(y, m - 1);
}

export const lastMonth = (now = new Date()) => shift(thisMonth(now), -1);
