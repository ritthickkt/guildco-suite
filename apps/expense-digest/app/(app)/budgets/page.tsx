import { Suspense } from "react";
import { requireSession } from "@/lib/session";
import { selectedMonth } from "@/lib/selected-month";
import { loadMonth } from "@/lib/report";
import { getBudgets } from "@/lib/db";
import { SPENDING_CATEGORIES } from "@/lib/categorise";
import { BudgetForm } from "@/components/budget-form";
import { PageHeader, PageSkeleton } from "@/components/ui";

export default function BudgetsPage({ searchParams }: PageProps<"/budgets">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Budgets searchParams={searchParams} />
    </Suspense>
  );
}

async function Budgets({ searchParams }: { searchParams: PageProps<"/budgets">["searchParams"] }) {
  await requireSession();
  const { month } = await selectedMonth(searchParams);
  const [budgets, { report }] = await Promise.all([getBudgets(), loadMonth(month)]);
  const byCategory = new Map(report.categories.map((c) => [c.category, c]));

  const rows = SPENDING_CATEGORIES.map((category) => ({
    category,
    budget: budgets[category] ?? null,
    spent: byCategory.get(category)?.total ?? 0,
    average: byCategory.get(category)?.average ?? 0,
  }));

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader title="Budgets">
        Monthly limits per category. Leave a field blank for no budget. For reference, the grey figures show
        spending in {month.label}
        {report.historyMonths ? ` and the ${report.historyMonths}-month average before it` : ""}.
      </PageHeader>
      <BudgetForm rows={rows} monthShort={month.short} showAverage={report.historyMonths > 0} />
    </div>
  );
}
