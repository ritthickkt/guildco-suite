"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE, SESSION_DAYS, checkPassword, createSessionToken } from "@/lib/auth";
import { requireSession } from "@/lib/session";
import { parseStatement, withDedupeKeys } from "@/lib/csv";
import { parsePdfStatement } from "@/lib/pdf";
import { CATEGORIES, SPENDING_CATEGORIES } from "@/lib/categorise";
import { deleteRule, getTransaction, insertTransactions, saveBudgets, saveInsights, saveSplit, setRule } from "@/lib/db";
import { loadMonth } from "@/lib/report";
import { generateInsights } from "@/lib/insights";
import { sendReceipt } from "@/lib/send";
import { parseMonth } from "@/lib/months";

// ---- auth ----

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const password = String(formData.get("password") ?? "");
  if (!(await checkPassword(password))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return "Wrong password.";
  }
  (await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  const next = String(formData.get("next") ?? "/");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

// ---- upload ----

export interface UploadResult {
  files: { name: string; parsed: number; added: number; from?: string; to?: string; error?: string }[];
}

export async function uploadStatements(_prev: UploadResult | null, formData: FormData): Promise<UploadResult> {
  await requireSession();
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const results: UploadResult["files"] = [];
  for (const file of files) {
    try {
      const isPdf = file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf";
      const txns = isPdf
        ? await parsePdfStatement(await file.arrayBuffer(), file.name)
        : parseStatement(await file.text(), file.name);
      const added = await insertTransactions(withDedupeKeys(txns));
      const dates = txns.map((t) => t.date).sort();
      results.push({ name: file.name, parsed: txns.length, added, from: dates[0], to: dates.at(-1) });
    } catch (err) {
      results.push({ name: file.name, parsed: 0, added: 0, error: err instanceof Error ? err.message : String(err) });
    }
  }
  revalidatePath("/", "layout");
  return { files: results };
}

// ---- categories ----

export async function setMerchantCategory(merchantKey: string, category: string | null) {
  await requireSession();
  if (category === null) await deleteRule(merchantKey);
  else {
    if (!CATEGORIES.includes(category)) throw new Error(`Unknown category ${category}`);
    await setRule(merchantKey, category);
  }
  revalidatePath("/", "layout");
}

/**
 * Splits one transaction across categories, e.g. a housemate's "Rent + owed" transfer into
 * Housing and Eating out. Parts must add up to the transaction exactly. An empty list un-splits it.
 */
export async function splitTransaction(id: number, parts: { category: string; amount: number }[]): Promise<string | null> {
  await requireSession();
  const txn = await getTransaction(id);
  if (!txn) return "That transaction no longer exists.";
  if (parts.length === 0) {
    await saveSplit(id, []);
    revalidatePath("/", "layout");
    return null;
  }
  if (parts.length < 2) return "A split needs at least two parts.";
  const sign = Math.sign(txn.amount);
  const cents = (n: number) => Math.round(n * 100);
  const clean = parts.map((p) => ({ category: p.category, amount: (sign * Math.abs(cents(p.amount))) / 100 }));
  if (clean.some((p) => !CATEGORIES.includes(p.category))) return "Pick a category for every part.";
  if (clean.some((p) => !Number.isFinite(p.amount) || p.amount === 0)) return "Every part needs an amount above $0.";
  if (clean.reduce((s, p) => s + cents(p.amount), 0) !== cents(txn.amount)) return "The parts must add up to the full amount.";
  await saveSplit(id, clean);
  revalidatePath("/", "layout");
  return null;
}

// ---- budgets ----

export async function updateBudgets(_prev: string | null, formData: FormData): Promise<string | null> {
  await requireSession();
  const budgets: Record<string, number> = {};
  for (const category of SPENDING_CATEGORIES) {
    const raw = String(formData.get(`budget:${category}`) ?? "").replace(/[$,\s]/g, "");
    if (!raw) continue;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return `"${raw}" isn't a valid amount for ${category}.`;
    budgets[category] = Math.round(n * 100) / 100;
  }
  await saveBudgets(budgets);
  revalidatePath("/", "layout");
  return "Saved";
}

// ---- receipt ----

export async function generateNotes(monthKey: string): Promise<{ error?: string }> {
  await requireSession();
  const month = parseMonth(monthKey);
  if (!month) return { error: "Bad month" };
  if (!process.env.ANTHROPIC_API_KEY) return { error: "ANTHROPIC_API_KEY isn't set." };
  const { report } = await loadMonth(month);
  const notes = await generateInsights(report);
  if (!notes) return { error: "Couldn't generate notes. Check the server logs." };
  await saveInsights(month.key, notes);
  revalidatePath("/receipt");
  return {};
}

export async function sendReceiptNow(monthKey: string): Promise<{ error?: string; message?: string }> {
  await requireSession();
  const month = parseMonth(monthKey);
  if (!month) return { error: "Bad month" };
  try {
    const result = await sendReceipt(month);
    revalidatePath("/receipt");
    return { message: `Sent "${result.subject}" to ${process.env.REPORT_TO}` };
  } catch (err) {
    return { error: err instanceof Error ? err.message : String(err) };
  }
}
