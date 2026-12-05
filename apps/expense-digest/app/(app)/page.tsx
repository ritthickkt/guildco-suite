import Link from "next/link";
import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { selectedMonth } from "@/lib/selected-month";
import { loadMonth } from "@/lib/report";
import { aud, pctChange, shortDate } from "@/lib/format";
import { MonthPicker } from "@/components/month-picker";
import { CountUp } from "@/components/motion";
import { CategoryBars, TrendChart } from "@/components/charts";
import { Card, CardTitle, EmptyState, PageHeader, PageSkeleton, Trend, linkClass } from "@/components/ui";

export default function OverviewPage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}

function Change({ current, base, label }: { current: number; base: number; label: string }) {
  const p = pctChange(current, base);
  if (p === null) return <span className="text-ink-3">No {label} data</span>;
  return (
    <span className="text-ink-2">
      <span className={`inline-flex items-center gap-1 font-medium ${p > 0 ? "text-over" : "text-good"}`}>
        <Trend up={p > 0} />
        {Math.abs(p).toFixed(0)}%
      </span>{" "}
      vs {label}
    </span>
  );
}

function Stat({ label, value, tone, children }: { label: string; value: number | null; tone?: "over"; children: React.ReactNode }) {
  return (
    <div className="px-5 py-5 sm:px-6 sm:py-6">
      <div className="text-[13px] font-medium text-ink-2">{label}</div>
      <div className={`num mt-2 text-[clamp(1.6rem,2.6vw,2.1rem)] font-bold leading-none tracking-[-0.03em] ${tone === "over" ? "text-over" : ""}`}>
        {value === null ? "—" : <CountUp value={value} />}
      </div>
      <div className="mt-2.5 text-[12.5px] leading-snug">{children}</div>
    </div>
  );
}

async function Overview({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  await requireSession();
  const { month, options, hasData } = await selectedMonth(searchParams);

  if (!hasData) {
    return (
      <EmptyState title="No transactions yet" action={{ href: "/upload", label: "Upload a CommBank CSV" }}>
        Export your transactions from NetBank as CSV and upload them. The first time, export the last few
        months so the dashboard has history to compare against.
      </EmptyState>
    );
  }

  const { report } = await loadMonth(month);
  const left = report.totalBudget !== null ? report.totalBudget - report.budgetedSpend : null;
  const overCount = report.categories.filter((c) => c.budget !== null && c.total > c.budget).length;

  return (
    <div className="space-y-8">
      <PageHeader title={month.label} aside={<MonthPicker value={month.key} options={options} />} />

      <section
        aria-label="Month summary"
        className="grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-4 [&>*]:border-line [&>*:nth-child(odd)]:border-r [&>*:nth-child(-n+2)]:border-b lg:[&>*]:!border-b-0 lg:[&>*:not(:last-child)]:border-r"
      >
        <Stat label="Spent" value={report.total}>
          {report.hasPrevious ? (
            <Change current={report.total} base={report.previousTotal} label={report.previousMonth.short} />
          ) : (
            <span className="text-ink-3">No {report.previousMonth.short} data</span>
          )}
        </Stat>
        <Stat
          label={left === null || left >= 0 ? "Left in budget" : "Over budget"}
          value={left === null ? null : Math.abs(left)}
          tone={left !== null && left < 0 ? "over" : undefined}
        >
          {left === null ? (
            <Link href="/budgets" className={linkClass}>
              Set budgets
            </Link>
          ) : (
            <span className="text-ink-2">
              {aud(report.budgetedSpend)} of {aud(report.totalBudget!)} ·{" "}
              {overCount ? <span className="font-medium text-over">{overCount} over</span> : "all on track"}
            </span>
          )}
        </Stat>
        <Stat label={report.historyMonths ? `${report.historyMonths}-month average` : "Average"} value={report.historyMonths ? report.averageTotal : null}>
          {report.historyMonths ? (
            <Change current={report.total} base={report.averageTotal} label="average" />
          ) : (
            <span className="text-ink-3">Upload earlier months</span>
          )}
        </Stat>
        <Stat label="Income" value={report.income}>
          {report.income ? (
            <span className="text-ink-2">
              Net{" "}
              <span className={`font-medium ${report.income >= report.total ? "text-good" : "text-over"}`}>
                {report.income >= report.total ? "+" : "−"}
                {aud(Math.abs(report.income - report.total))}
              </span>
            </span>
          ) : (
            <span className="text-ink-3">None this month</span>
          )}
        </Stat>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3 lg:self-start">
          <CardTitle
            aside={
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden className="inline-block h-3 w-0.5 rounded-full bg-ink" /> budget
                <span className="hidden sm:inline">· select a row for its transactions</span>
              </span>
            }
          >
            By category
          </CardTitle>
          {report.categories.length ? (
            <CategoryBars lines={report.categories} report={report} />
          ) : (
            <p className="text-[14px] text-ink-2">No spending this month.</p>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardTitle>Last 12 months</CardTitle>
            <TrendChart report={report} />
          </Card>
          <Card>
            <CardTitle>Top merchants</CardTitle>
            <ul className="-my-2 divide-y divide-line text-[14px]">
              {report.topMerchants.slice(0, 6).map((m) => (
                <li key={m.name} className="flex justify-between gap-3 py-2.5">
                  <span className="truncate">
                    {m.name} <span className="num text-ink-3">×{m.count}</span>
                  </span>
                  <span className="num font-medium">{aud(m.total)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardTitle>Biggest purchases</CardTitle>
            <ul className="-my-2 divide-y divide-line text-[14px]">
              {report.biggestPurchases.map((p, i) => (
                <li key={i} className="flex justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate">{p.name}</span>
                    <span className="num text-[12.5px] text-ink-3">
                      {shortDate(p.date)} · {p.category}
                    </span>
                  </span>
                  <span className="num font-medium">{aud(p.amount, true)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
