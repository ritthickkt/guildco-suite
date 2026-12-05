import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { selectedMonth } from "@/lib/selected-month";
import { loadMonth } from "@/lib/report";
import { getInsights, lastSend } from "@/lib/db";
import { renderReceipt } from "@/lib/receipt";
import { MonthPicker } from "@/components/month-picker";
import { ReceiptActions } from "@/components/receipt-actions";
import { Card, EmptyState, PageHeader, PageSkeleton } from "@/components/ui";

export default function ReceiptPage({ searchParams }: PageProps<"/receipt">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Receipt searchParams={searchParams} />
    </Suspense>
  );
}

const when = (d: Date) =>
  d.toLocaleString("en-AU", { timeZone: "Australia/Sydney", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

async function Receipt({ searchParams }: { searchParams: PageProps<"/receipt">["searchParams"] }) {
  await requireSession();
  const { month, options, hasData } = await selectedMonth(searchParams);
  if (!hasData) {
    return <EmptyState title="No receipt yet" action={{ href: "/upload", label: "Upload a CSV" }}>Upload a statement first.</EmptyState>;
  }

  const [{ report }, insights, sent] = await Promise.all([loadMonth(month), getInsights(month.key), lastSend(month.key, "receipt")]);
  const { subject, html } = renderReceipt(report, insights?.bullets ?? null, { appUrl: process.env.APP_URL });

  return (
    <div className="space-y-8">
      <PageHeader title="Receipt" aside={<MonthPicker value={month.key} options={options} />}>
        This is the email exactly as it will arrive.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <iframe
          title={`${month.label} receipt preview`}
          srcDoc={html.replace("</head>", `${PREVIEW_SCROLLBAR}</head>`)}
          sandbox=""
          className="h-[1400px] w-full rounded-3xl border border-line bg-ground-2"
        />
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <dl className="space-y-4 text-[14px]">
              <div>
                <dt className="text-[12.5px] font-medium text-ink-3">Subject</dt>
                <dd className="mt-1 font-bold">{subject}</dd>
              </div>
              <div>
                <dt className="text-[12.5px] font-medium text-ink-3">To</dt>
                <dd className="mt-1 break-all">{process.env.REPORT_TO || <span className="font-medium text-over">REPORT_TO not set</span>}</dd>
              </div>
              <div>
                <dt className="text-[12.5px] font-medium text-ink-3">Status</dt>
                <dd className="mt-1 flex items-center gap-2">
                  <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${sent ? "bg-good" : "bg-ink-3"}`} />
                  {sent ? `Sent ${when(sent)}` : "Not sent yet"}
                </dd>
              </div>
            </dl>
          </Card>
          <ReceiptActions
            monthKey={month.key}
            hasNotes={!!insights}
            notesAt={insights ? when(insights.createdAt) : null}
            canAi={!!process.env.ANTHROPIC_API_KEY}
            canSend={!!process.env.RESEND_API_KEY && !!process.env.REPORT_TO}
          />
          <p className="px-1 text-[12.5px] leading-relaxed text-ink-3">
            The scheduled email goes out automatically the morning after last month’s statement is uploaded, with
            fresh notes.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Preview only, never in the sent email: the iframe's own scrollbar, drawn to match the app. */
const PREVIEW_SCROLLBAR = `<style>
  :root { color-scheme: dark; scrollbar-color: #2a2b31 transparent; scrollbar-width: thin; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #2a2b31; border-radius: 999px; border: 2px solid #0b0c0f; }
  ::-webkit-scrollbar-thumb:hover { background: #3a3b42; }
</style>`;
