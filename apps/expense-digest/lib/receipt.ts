import { brand } from "@guildco/brand";
import type { Report } from "./report";

// Email-safe receipt: tables + inline styles only (Gmail/Outlook strip <style> and flexbox).
const MONO = `'SF Mono','Menlo','Consolas','Courier New',monospace`;
const INK = "#1b1c20";
const FADED = "#6f6a64";
const RED = "#b42318";
const GREEN = "#067647";
const PAPER = "#fbf8f4";
// Guild & Co ground: the receipt sits on the same near-black as the app
const GROUND = "#0b0c0f";
const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;

const money = (n: number) =>
  (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const pct = (current: number, base: number) => {
  if (!base) return "—";
  const p = ((current - base) / base) * 100;
  return `${p > 0 ? "+" : ""}${p.toFixed(1)}%`;
};

/** The suite credit under the receipt: small, on the dark ground, never on the paper. */
export const poweredBy = () => {
  const mark = `<span style="font-weight:800;letter-spacing:-0.4px;color:#a3a4ac">guild<span style="color:#a9c7ec">&amp;</span></span>`;
  const inner = `Powered by ${mark}`;
  const body = brand.site ? `<a href="${brand.site}" style="color:#8b8c94;text-decoration:none">${inner}</a>` : inner;
  return `<div style="font-family:${SANS};font-size:12px;color:#8b8c94;margin-top:22px">${body}</div>`;
};

const ddmm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

const rule = (char = "-") =>
  `<tr><td colspan="3" style="padding:10px 0;font-family:${MONO};font-size:12px;color:${FADED};letter-spacing:1px;white-space:nowrap;overflow:hidden">${char.repeat(44)}</td></tr>`;

const row = (left: string, right: string, opts: { qty?: string; bold?: boolean; size?: number; color?: string } = {}) => {
  const style = `font-family:${MONO};font-size:${opts.size ?? 13}px;line-height:1.5;color:${opts.color ?? INK};${opts.bold ? "font-weight:700;" : ""}padding:1px 0;vertical-align:top`;
  return `<tr>
    <td style="${style};width:34px">${opts.qty ?? ""}</td>
    <td style="${style}">${left}</td>
    <td style="${style};text-align:right;white-space:nowrap">${right}</td>
  </tr>`;
};

const heading = (text: string) =>
  `<tr><td colspan="3" style="font-family:${MONO};font-size:11px;letter-spacing:2px;color:${FADED};padding:0 0 6px">${text}</td></tr>`;

/** Deterministic fake barcode from the receipt number. */
function barcode(seed: string): string {
  let x = [...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const cells: string[] = [];
  for (let i = 0; i < 46; i++) {
    x = (x * 1103515245 + 12345) >>> 0;
    const w = 1 + (x % 3);
    cells.push(`<td style="width:${w}px;height:44px;background:${i % 2 ? PAPER : INK};font-size:0;line-height:0">&nbsp;</td>`);
  }
  return `<table role="presentation" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto"><tr>${cells.join("")}</tr></table>`;
}

/** Short notices (the upload reminder) on the same paper and ground as the receipt. */
export function renderNotice(lines: string[], link?: { href: string; label: string }) {
  const body = lines.map((l) => `<p style="font-family:${MONO};font-size:13px;line-height:1.6;color:${INK};margin:0 0 12px">${esc(l)}</p>`).join("");
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${GROUND}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${GROUND}"><tr><td align="center" style="padding:40px 12px 28px">
  <table role="presentation" width="420" cellspacing="0" cellpadding="0" style="width:100%;max-width:420px;background:${PAPER};box-shadow:0 24px 48px rgba(0,0,0,.6)">
    <tr><td style="padding:26px 26px 14px">
      <div style="font-family:${MONO};font-size:16px;font-weight:700;letter-spacing:3px;color:${INK};margin-bottom:16px">EXPENSE DIGEST</div>
      ${body}
      ${link ? `<p style="margin:0 0 12px"><a href="${esc(link.href)}" style="font-family:${MONO};font-size:13px;color:${INK}">${esc(link.label)} →</a></p>` : ""}
    </td></tr>
  </table>
  ${poweredBy()}
</td></tr></table>
</body></html>`;
}

export function renderReceipt(report: Report, notes: string[] | null, opts: { issued?: Date; appUrl?: string } = {}) {
  const { month, previousMonth } = report;
  const issued = (opts.issued ?? new Date()).toLocaleString("en-AU", {
    timeZone: "Australia/Sydney", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const receiptNo = month.key.replace("-", "");
  const left = report.totalBudget !== null ? report.totalBudget - report.budgetedSpend : null;

  const items = report.categories
    .filter((c) => c.total !== 0)
    .map((c) => {
      const over = c.budget !== null && c.total > c.budget;
      const sub =
        c.budget !== null
          ? `<div style="font-size:11px;color:${over ? RED : FADED}">budget ${money(c.budget)}${over ? ` · <span style="white-space:nowrap">OVER ${money(c.total - c.budget)}</span>` : ""}</div>`
          : "";
      return row(`${esc(c.category.toUpperCase())}${sub}`, money(c.total), { qty: String(c.count || "") });
    })
    .join("");

  const unspent = report.categories
    .filter((c) => c.total === 0 && c.budget)
    .map((c) => esc(c.category))
    .join(", ");

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
<body style="margin:0;padding:0;background:${GROUND}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${GROUND}"><tr><td align="center" style="padding:40px 12px 28px">
  <table role="presentation" width="400" cellspacing="0" cellpadding="0" style="width:100%;max-width:400px;background:${PAPER};box-shadow:0 24px 48px rgba(0,0,0,.6)">
    <tr><td style="padding:28px 26px 22px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr><td colspan="3" align="center" style="font-family:${MONO};color:${INK}">
          <div style="font-size:20px;font-weight:700;letter-spacing:4px">EXPENSE DIGEST</div>
          <div style="font-size:11px;letter-spacing:2px;color:${FADED};margin-top:4px">MONTHLY SPENDING RECEIPT</div>
        </td></tr>
        ${rule("=")}
        ${row("PERIOD", `${ddmm(month.start)}–${ddmm(month.end)}/${month.key.slice(2, 4)}`, { size: 12 })}
        ${row("RECEIPT #", receiptNo, { size: 12 })}
        ${row("ISSUED", issued.replace(",", ""), { size: 12 })}
        ${rule()}
        <tr>
          <td style="font-family:${MONO};font-size:11px;color:${FADED};letter-spacing:1px;padding-bottom:4px">QTY</td>
          <td style="font-family:${MONO};font-size:11px;color:${FADED};letter-spacing:1px;padding-bottom:4px">ITEM</td>
          <td style="font-family:${MONO};font-size:11px;color:${FADED};letter-spacing:1px;padding-bottom:4px;text-align:right">AMOUNT</td>
        </tr>
        ${items || row("NO PURCHASES", money(0))}
        ${unspent ? `<tr><td></td><td colspan="2" style="font-family:${MONO};font-size:11px;color:${FADED};padding-top:6px">Nothing spent on: ${unspent}</td></tr>` : ""}
        ${rule()}
        ${row(`${report.transactionCount} PURCHASES`, "", { size: 12, color: FADED })}
        ${row("TOTAL", money(report.total), { bold: true, size: 20 })}
        ${rule()}
        ${left !== null ? row("BUDGETED CATEGORIES", `${money(report.budgetedSpend)} / ${money(report.totalBudget!)}`, { size: 12 }) : ""}
        ${left !== null ? row(left >= 0 ? "CHANGE (UNDER BUDGET)" : "OVER BUDGET", money(Math.abs(left)), { bold: true, color: left >= 0 ? GREEN : RED }) : ""}
        ${report.hasPrevious ? row(`VS ${previousMonth.short.toUpperCase()} (${money(report.previousTotal)})`, pct(report.total, report.previousTotal), { size: 12 }) : ""}
        ${report.historyMonths ? row(`VS ${report.historyMonths}-MO AVG (${money(report.averageTotal)})`, pct(report.total, report.averageTotal), { size: 12 }) : ""}
        ${report.income ? row("INCOME", money(report.income), { size: 12 }) : ""}
        ${report.income ? row("NET SAVED", money(report.income - report.total), { size: 12, color: report.income >= report.total ? GREEN : RED }) : ""}
        ${report.topMerchants.length ? `${rule()}${heading("TOP MERCHANTS")}${report.topMerchants
          .slice(0, 5)
          .map((m) => row(`${esc(m.name)} <span style="color:${FADED}">x${m.count}</span>`, money(m.total), { size: 12 }))
          .join("")}` : ""}
        ${report.biggestPurchases.length ? `${rule()}${heading("BIGGEST ITEMS")}${report.biggestPurchases
          .map((p) => row(esc(p.name), money(p.amount), { size: 12, qty: `<span style="color:${FADED}">${ddmm(p.date)}</span>` }))
          .join("")}` : ""}
        ${notes?.length ? `${rule()}${heading("CASHIER'S NOTES")}${notes
          .map((n) => `<tr><td style="font-family:${MONO};font-size:12px;color:${FADED};vertical-align:top;padding:2px 0">*</td><td colspan="2" style="font-family:${MONO};font-size:12px;line-height:1.5;color:${INK};padding:2px 0">${esc(n)}</td></tr>`)
          .join("")}` : ""}
        ${rule("=")}
        <tr><td colspan="3" align="center" style="padding-top:6px">${barcode(receiptNo)}
          <div style="font-family:${MONO};font-size:11px;letter-spacing:3px;color:${INK};margin-top:6px">${receiptNo}</div>
          <div style="font-family:${MONO};font-size:12px;color:${FADED};margin-top:14px">THANK YOU · SEE YOU NEXT MONTH</div>
          ${opts.appUrl ? `<div style="margin-top:12px"><a href="${esc(opts.appUrl)}" style="font-family:${MONO};font-size:12px;color:${INK}">Open dashboard →</a></div>` : ""}
        </td></tr>
      </table>
    </td></tr>
  </table>
  ${poweredBy()}
</td></tr></table>
</body></html>`;

  return { subject: `🧾 ${month.label}: ${money(report.total)} spent`, html };
}
