import { monthLooksComplete, sendReceipt, sendReminder } from "@/lib/send";
import { lastSend } from "@/lib/db";
import { connection } from "next/server";
import { lastMonth, parseMonth } from "@/lib/months";

export const maxDuration = 300;

// Vercel Cron calls this daily (see vercel.json) with `Authorization: Bearer $CRON_SECRET`.
//  - Last month's receipt already sent        -> nothing to do
//  - Statement for last month uploaded        -> send the receipt
//  - Not uploaded yet, and it's the 1st/4th/7th -> send an upload reminder
// Force a specific month: add ?month=2026-10 (always sends, even if sent before).
export async function GET(request: Request) {
  await connection(); // never prerender; must run outside the try so Next's bail-out isn't swallowed
  try {
    return await run(request);
  } catch (err) {
    console.error("monthly-receipt cron failed:", err);
    return Response.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

async function run(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const param = new URL(request.url).searchParams.get("month");
  if (param) {
    const month = parseMonth(param);
    if (!month) return new Response("Bad month", { status: 400 });
    return Response.json({ action: "receipt", month: month.key, ...(await sendReceipt(month, { refreshNotes: true })) });
  }

  const month = lastMonth();
  if (await lastSend(month.key, "receipt")) return Response.json({ action: "none", reason: "already sent", month: month.key });

  if (await monthLooksComplete(month)) {
    return Response.json({ action: "receipt", month: month.key, ...(await sendReceipt(month, { refreshNotes: true })) });
  }

  const day = Number(new Date().toLocaleDateString("en-AU", { timeZone: "Australia/Sydney", day: "numeric" }));
  if ([1, 4, 7].includes(day)) {
    return Response.json({ action: "reminder", month: month.key, id: await sendReminder(month) });
  }
  return Response.json({ action: "none", reason: "waiting for statement", month: month.key });
}
