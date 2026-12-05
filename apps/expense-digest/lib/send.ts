import "server-only";
import { Resend } from "resend";
import { generateInsights } from "./insights";
import { getInsights, latestTransactionDate, recordSend, saveInsights } from "./db";
import { loadMonth } from "./report";
import { renderNotice, renderReceipt } from "./receipt";
import type { Month } from "./months";

export async function sendEmail(subject: string, html: string): Promise<string> {
  const { RESEND_API_KEY, REPORT_TO, REPORT_FROM } = process.env;
  if (!RESEND_API_KEY || !REPORT_TO) throw new Error("RESEND_API_KEY and REPORT_TO must be set");
  const resend = new Resend(RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: REPORT_FROM || "Expense Digest <onboarding@resend.dev>",
    to: REPORT_TO.split(",").map((s) => s.trim()),
    subject,
    html,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
  return data!.id;
}

/** Builds the month's receipt (generating AI notes if there aren't any yet) and emails it. */
export async function sendReceipt(month: Month, opts: { refreshNotes?: boolean } = {}) {
  const { report } = await loadMonth(month);
  let notes = opts.refreshNotes ? null : (await getInsights(month.key))?.bullets ?? null;
  if (!notes) {
    notes = await generateInsights(report);
    if (notes) await saveInsights(month.key, notes);
  }
  const { subject, html } = renderReceipt(report, notes, { appUrl: process.env.APP_URL });
  const id = await sendEmail(subject, html);
  await recordSend(month.key, "receipt");
  return { id, subject, total: report.total, transactionCount: report.transactionCount };
}

/**
 * Is the month's data complete enough to send? True once we have a transaction dated after the
 * month ended, or one within its last 2 days (a statement exported right at month end).
 */
export async function monthLooksComplete(month: Month): Promise<boolean> {
  const latest = await latestTransactionDate();
  if (!latest) return false;
  const [y, m, d] = month.end.split("-").map(Number);
  const nearEnd = new Date(Date.UTC(y, m - 1, d - 2)).toISOString().slice(0, 10);
  return latest >= nearEnd;
}

export async function sendReminder(month: Month) {
  const url = process.env.APP_URL ? `${process.env.APP_URL.replace(/\/$/, "")}/upload` : null;
  const html = renderNotice(
    [
      `Your ${month.label} receipt is waiting on its statement.`,
      `Export ${month.label} from NetBank (each account → Export → CSV) and upload it. The receipt goes out the next morning, or straight away with "Send now".`,
    ],
    url ? { href: url, label: "Upload statement" } : undefined,
  );
  const id = await sendEmail(`⏳ Upload your ${month.label} statement`, html);
  await recordSend(month.key, "reminder");
  return id;
}
