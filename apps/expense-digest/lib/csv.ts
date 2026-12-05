// Parses bank CSV exports into a common shape. Handles the usual Australian formats:
//   CommBank / ANZ: no header -> date, amount, description[, balance]
//   NAB:            header    -> Date, Amount, ..., Transaction Details, ..., Merchant Name
//   Westpac:        header    -> Bank Account, Date, Narrative, Debit Amount, Credit Amount, ...
// Plus anything else with recognisable column names (date / description / amount or debit+credit).

export interface Transaction {
  date: string; // YYYY-MM-DD
  description: string;
  merchant?: string; // when the bank provides a cleaned-up merchant name
  amount: number; // negative = money out
  source: string; // file it came from
}

/** RFC-4180-ish CSV parser (quoted fields, escaped quotes, CRLF). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((f) => f.trim() !== "")) rows.push(row.map((f) => f.trim()));
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== "")) rows.push(row.map((f) => f.trim()));
  return rows;
}

const MONTHS: Record<string, number> = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

/** Australian date formats -> YYYY-MM-DD, or null. Day-first, never US month-first. */
export function parseDate(s: string): string | null {
  const v = s.trim();
  let y: number, m: number, d: number;
  let match;
  if ((match = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) [y, m, d] = [+match[1], +match[2], +match[3]];
  else if ((match = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/))) [d, m, y] = [+match[1], +match[2], +match[3]];
  else if ((match = v.match(/^(\d{1,2})[\s-]([A-Za-z]{3})[A-Za-z]*[\s-](\d{2,4})$/))) {
    d = +match[1]; m = MONTHS[match[2].toLowerCase()]; y = +match[3];
    if (!m) return null;
  } else return null;
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** "$1,234.50", "-12.00", "+5", "(12.50)" -> number, or null. */
export function parseAmount(s: string): number | null {
  let v = s.trim().replace(/[$,\s]|AUD/gi, "");
  if (!v) return null;
  let negative = false;
  if (/^\(.*\)$/.test(v)) { negative = true; v = v.slice(1, -1); }
  if (/CR$/i.test(v)) v = v.slice(0, -2);
  if (/DR$/i.test(v)) { negative = true; v = v.slice(0, -2); }
  if (!/^[+-]?\d+(\.\d+)?$/.test(v)) return null;
  const n = Number(v);
  return negative ? -Math.abs(n) : n;
}

const findCol = (header: string[], ...patterns: RegExp[]) => {
  for (const p of patterns) {
    const i = header.findIndex((h) => p.test(h));
    if (i !== -1) return i;
  }
  return -1;
};

export function parseStatement(text: string, source: string): Transaction[] {
  const rows = parseCsv(text.replace(/^﻿/, ""));
  if (!rows.length) return [];

  const hasHeader = !rows[0].some((c) => parseDate(c)) && rows[0].some((c) => /[a-z]/i.test(c));
  const body = hasHeader ? rows.slice(1) : rows;
  let dateCol: number, descCol: number, amountCol = -1, debitCol = -1, creditCol = -1, merchantCol = -1;

  if (hasHeader) {
    const h = rows[0].map((c) => c.toLowerCase());
    dateCol = findCol(h, /^(transaction )?date$/, /date/);
    descCol = findCol(h, /transaction details|narrative|^description$|^details$/, /description|details|memo|payee/);
    merchantCol = findCol(h, /merchant/);
    amountCol = findCol(h, /^amount$/, /amount(?!.*(debit|credit))/);
    debitCol = findCol(h, /debit|withdrawal|money out|paid out/);
    creditCol = findCol(h, /credit|deposit|money in|paid in/);
    if (amountCol !== -1 && (amountCol === debitCol || amountCol === creditCol)) amountCol = -1;
    if (dateCol === -1 || descCol === -1 || (amountCol === -1 && debitCol === -1)) {
      throw new Error(`${source}: couldn't recognise columns in header: ${rows[0].join(", ")}`);
    }
  } else {
    // No header: date = column that parses as a date; amount = first numeric column after it;
    // description = the most text-y column.
    const sample = body.slice(0, 50);
    const width = Math.max(...sample.map((r) => r.length));
    const share = (col: number, test: (s: string) => boolean) =>
      sample.filter((r) => r[col] !== undefined && test(r[col])).length / sample.length;
    dateCol = [...Array(width).keys()].find((c) => share(c, (s) => !!parseDate(s)) > 0.9) ?? -1;
    amountCol = [...Array(width).keys()].find((c) => c > dateCol && share(c, (s) => parseAmount(s) !== null) > 0.9) ?? -1;
    const textiness = (c: number) => sample.reduce((n, r) => n + (r[c] && parseAmount(r[c]) === null && !parseDate(r[c]) ? r[c].length : 0), 0);
    descCol = [...Array(width).keys()].filter((c) => c !== dateCol && c !== amountCol).sort((a, b) => textiness(b) - textiness(a))[0] ?? -1;
    if (dateCol === -1 || amountCol === -1 || descCol === -1) {
      throw new Error(`${source}: couldn't work out the columns. First row: ${rows[0].join(", ")}`);
    }
  }

  const out: Transaction[] = [];
  for (const r of body) {
    const date = parseDate(r[dateCol] ?? "");
    if (!date) continue; // footer lines, opening balance rows etc.
    let amount: number | null;
    if (amountCol !== -1) amount = parseAmount(r[amountCol] ?? "");
    else {
      const debit = parseAmount(r[debitCol] ?? "") ?? 0;
      const credit = creditCol !== -1 ? parseAmount(r[creditCol] ?? "") ?? 0 : 0;
      amount = Math.abs(credit) - Math.abs(debit);
    }
    if (amount === null || amount === 0) continue;
    out.push({
      date,
      description: (r[descCol] ?? "").replace(/\s+/g, " "),
      merchant: merchantCol !== -1 && r[merchantCol] ? r[merchantCol] : undefined,
      amount,
      source,
    });
  }
  return out;
}

/**
 * Stable keys for de-duplication across overlapping exports. Identical rows within one file
 * (two $6.50 coffees on the same day) get occurrence numbers 1, 2, ... so both are kept, while
 * re-uploading the same period maps onto the same keys and is skipped.
 */
export function withDedupeKeys(txns: Transaction[]): (Transaction & { dedupeKey: string })[] {
  const seen = new Map<string, number>();
  return txns.map((t) => {
    const base = `${t.date}|${t.amount.toFixed(2)}|${t.description.toLowerCase()}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return { ...t, dedupeKey: `${base}|${n}` };
  });
}
