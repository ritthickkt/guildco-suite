import "server-only";
import { getDocumentProxy } from "unpdf";
import { parseAmount, parseDate, type Transaction } from "./csv";

// Parses a CommBank "Transaction Summary" PDF (NetBank / app -> Statements -> Transaction summary).
// Layout per page: a "Date | Transaction details | Amount | Balance" header, then one line per
// transaction with continuation lines (card, value date, transfer note) indented under the details
// column. Continuation lines are joined with spaces, matching how CommBank's CSV export writes the
// description, so a later CSV of the same period de-duplicates against these rows.

interface Item {
  x: number;
  y: number;
  text: string;
}

const MONEY = /^-?\$[\d,]+\.\d{2}$/;
const ROW_DATE = /^\d{2} [A-Z][a-z]{2} \d{4}$/;

export async function parsePdfStatement(data: ArrayBuffer, source: string): Promise<Transaction[]> {
  const pdf = await getDocumentProxy(new Uint8Array(data));
  const out: Transaction[] = [];
  let current: Transaction | null = null;
  let sawHeader = false;

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const items: Item[] = [];
    for (const it of content.items) {
      if (!("str" in it) || !it.str.trim()) continue;
      items.push({ x: it.transform[4], y: it.transform[5], text: it.str.trim() });
    }

    // Group into lines by baseline (PDF y grows upwards), then order left to right.
    const lines: Item[][] = [];
    for (const it of items.sort((a, b) => b.y - a.y || a.x - b.x)) {
      const line = lines.at(-1);
      if (line && Math.abs(line[0].y - it.y) < 2.5) line.push(it);
      else lines.push([it]);
    }
    lines.forEach((l) => l.sort((a, b) => a.x - b.x));

    // Column positions come from this page's header row; pages without one hold no transactions.
    const header = lines.find((l) => l.some((i) => i.text === "Date") && l.some((i) => /^Transaction details$/.test(i.text)));
    if (!header) {
      current = null;
      continue;
    }
    sawHeader = true;
    const detailsX = header.find((i) => i.text === "Transaction details")!.x;
    const amountX = header.find((i) => i.text === "Amount")?.x ?? Infinity;
    const headerY = header[0].y;

    for (const line of lines) {
      if (line[0].y >= headerY) continue; // header and anything above it
      const text = line.map((i) => i.text).join(" ");
      const first = line[0];

      // A transaction row: date, details, amount, balance. The amount is the first money value.
      const dateText = line.filter((i) => i.x < detailsX - 2).map((i) => i.text).join(" ");
      const money = line.filter((i) => MONEY.test(i.text));
      if (ROW_DATE.test(dateText) && money.length >= 1) {
        const date = parseDate(dateText);
        const amount = parseAmount(money[0].text);
        const details = line
          .filter((i) => i.x >= detailsX - 2 && i.x < Math.min(money[0].x, amountX - 40))
          .map((i) => i.text)
          .join(" ");
        if (date && amount !== null && amount !== 0) {
          current = { date, description: details, amount, source };
          out.push(current);
        } else current = null;
        continue;
      }

      // Continuation: starts at the details column and carries no money values.
      if (current && Math.abs(first.x - detailsX) < 6 && !money.length) {
        current.description = `${current.description} ${text}`;
        continue;
      }

      current = null; // footer, closing letter text, anything else
    }
  }

  if (!sawHeader) {
    throw new Error(`${source}: not a CommBank Transaction Summary. For other banks, export a CSV.`);
  }
  for (const t of out) t.description = t.description.replace(/\s+/g, " ").trim();
  return out;
}
