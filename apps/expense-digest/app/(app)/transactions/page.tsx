import Link from "next/link";
import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { selectedMonth } from "@/lib/selected-month";
import { loadMonth } from "@/lib/report";
import { CATEGORIES, IGNORE, merchantKey } from "@/lib/categorise";
import { aud, shortDate } from "@/lib/format";
import { MonthPicker } from "@/components/month-picker";
import { TransactionRow, type RowData } from "@/components/transaction-row";
import { Card, EmptyState, PageHeader, PageSkeleton, buttonClass, inputClass, linkClass } from "@/components/ui";

export default function TransactionsPage({ searchParams }: PageProps<"/transactions">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Transactions searchParams={searchParams} />
    </Suspense>
  );
}

async function Transactions({ searchParams }: { searchParams: PageProps<"/transactions">["searchParams"] }) {
  await requireSession();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const category = typeof params.category === "string" ? params.category : "";
  const { month, options, hasData } = await selectedMonth(searchParams);

  if (!hasData) {
    return <EmptyState title="No transactions yet" action={{ href: "/upload", label: "Upload a CSV" }}>Upload a statement to see transactions here.</EmptyState>;
  }

  const { rows } = await loadMonth(month);
  const needle = q.toLowerCase();
  const matches = (r: (typeof rows)[number]) =>
    (!category || r.category === category) &&
    (!needle || r.merchant.toLowerCase().includes(needle) || r.txn.description.toLowerCase().includes(needle));

  // Split transactions arrive as one row per part: regroup them for display.
  const grouped: RowData[] = [];
  const byId = new Map<number, RowData>();
  for (const r of rows) {
    const existing = byId.get(r.txn.id);
    const part = { category: r.category, amount: r.txn.amount, ignored: r.kind === "ignored" };
    if (existing) {
      existing.parts!.push(part);
      continue;
    }
    const row: RowData = {
      id: r.txn.id,
      date: shortDate(r.txn.date),
      merchant: r.merchant,
      merchantKey: merchantKey(r.txn),
      description: r.txn.description,
      amount: r.split ? r.split.total : r.txn.amount,
      category: r.category,
      ruled: r.ruled,
      ignored: r.kind === "ignored",
      parts: r.split ? [part] : null,
    };
    byId.set(r.txn.id, row);
    grouped.push(row);
  }
  const matchedIds = new Set(rows.filter(matches).map((r) => r.txn.id));
  const filtered = grouped.filter((g) => matchedIds.has(g.id));
  const net = rows.filter((r) => matches(r) && (r.kind === "spend" || r.kind === "refund")).reduce((s, r) => s - r.txn.amount, 0);
  const other = rows.filter((r) => r.category === "Other" && r.kind === "spend").length;

  return (
    <div className="space-y-6">
      <PageHeader title="Transactions" aside={<MonthPicker value={month.key} options={options} />} />

      <form className="flex flex-wrap gap-2" action="/transactions">
        <input type="hidden" name="month" value={month.key} />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search merchant or description"
          type="search"
          aria-label="Search transactions"
          className={`min-w-0 flex-1 basis-56 ${inputClass}`}
        />
        <select name="category" aria-label="Category" defaultValue={category} className={`select ${inputClass}`}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className={buttonClass("secondary")}>Filter</button>
        {(q || category) && (
          <Link href={`/transactions?month=${month.key}`} className="self-center px-2 text-[14px] text-ink-2 underline decoration-line-strong underline-offset-4 hover:text-ink">
            Clear
          </Link>
        )}
      </form>

      {other > 0 && !category && (
        <p className="rounded-2xl border border-[rgb(61_123_209/0.3)] bg-[rgb(61_123_209/0.08)] px-4 py-3 text-[14px] text-ink-2">
          {other} purchase{other === 1 ? " is" : "s are"} uncategorised.{" "}
          <Link href={`/transactions?month=${month.key}&category=Other`} className={linkClass}>
            Review them
          </Link>
          . Changing a category applies to that merchant from then on.
        </p>
      )}

      <Card className="overflow-hidden !p-0">
        <div className="flex items-center justify-between border-b border-line px-5 py-3 text-[13px] text-ink-2 sm:px-6">
          <span>
            {filtered.length} transaction{filtered.length === 1 ? "" : "s"}
          </span>
          <span>
            Net spend <span className="num font-bold text-ink">{aud(net, true)}</span>
          </span>
        </div>
        <ul className="divide-y divide-line">
          {filtered.map((r) => (
            <TransactionRow key={r.id} row={r} />
          ))}
          {!filtered.length && <li className="px-6 py-14 text-center text-[14px] text-ink-2">Nothing matches.</li>}
        </ul>
      </Card>
      <p className="max-w-[80ch] text-[12.5px] leading-relaxed text-ink-3">
        Struck-through rows are “{IGNORE}” (transfers between your accounts, card repayments) and aren’t counted.
        Green amounts are money in. In “Income” they count as income; in a spending category they’re a refund and reduce it.
        To put one transaction in more than one category, like a housemate’s “rent + owed” transfer, split it.
      </p>
    </div>
  );
}
