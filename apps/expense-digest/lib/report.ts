import "server-only";
import { applySplit, categoriser, type Categorised } from "./categorise";
import { getBudgets, getRules, getSplits, getTransactions, type StoredTransaction } from "./db";
import { shift, type Month } from "./months";

export interface CategoryLine {
  category: string;
  count: number; // purchases this month
  total: number; // net of refunds
  previous: number;
  average: number; // over the prior months that have data (up to 3)
  budget: number | null;
}

export interface Report {
  month: Month;
  previousMonth: Month;
  total: number;
  previousTotal: number;
  averageTotal: number;
  hasPrevious: boolean;
  historyMonths: number; // how many of the 3 prior months have data
  totalBudget: number | null; // sum of all category budgets
  budgetedSpend: number; // spend in categories that have a budget (compare this with totalBudget)
  income: number;
  categories: CategoryLine[];
  topMerchants: { name: string; total: number; count: number }[];
  biggestPurchases: { date: string; name: string; amount: number; category: string }[];
  transactionCount: number;
  trend: { month: Month; total: number; hasData: boolean }[]; // 12 months ending at `month`
}

const round = (n: number) => Math.round(n * 100) / 100;

export interface MonthData {
  report: Report;
  rows: Categorised<StoredTransaction>[]; // the report month's transactions, categorised; split ones appear once per part
}

export async function loadMonth(target: Month): Promise<MonthData> {
  const first = shift(target, -11);
  const [txns, rules, budgets] = await Promise.all([getTransactions(first.start, target.end), getRules(), getBudgets()]);
  const splits = await getSplits(txns.map((t) => t.id));
  const categorise = categoriser(rules);
  const all = txns.flatMap((t) => applySplit(categorise(t), splits.get(t.id)));

  const byMonth = new Map<string, Categorised<StoredTransaction>[]>();
  for (const c of all) {
    const key = c.txn.date.slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key)!.push(c);
  }

  const spendByCategory = (key: string) => {
    const out = new Map<string, number>();
    for (const c of byMonth.get(key) ?? []) {
      if (c.kind !== "spend" && c.kind !== "refund") continue;
      out.set(c.category, (out.get(c.category) ?? 0) - c.txn.amount);
    }
    return out;
  };
  const sum = (m: Map<string, number>) => [...m.values()].reduce((s, v) => s + v, 0);

  const prev = shift(target, -1);
  const history = [1, 2, 3].map((i) => shift(target, -i)).filter((m) => byMonth.has(m.key));
  const current = spendByCategory(target.key);
  const previous = spendByCategory(prev.key);
  const prior = history.map((m) => spendByCategory(m.key));
  const avg = (f: (p: Map<string, number>) => number) => (prior.length ? prior.reduce((s, p) => s + f(p), 0) / prior.length : 0);

  const counts = new Map<string, number>();
  for (const c of byMonth.get(target.key) ?? []) if (c.kind === "spend") counts.set(c.category, (counts.get(c.category) ?? 0) + 1);

  const categories: CategoryLine[] = [...new Set([...current.keys(), ...Object.keys(budgets)])]
    .map((category) => ({
      category,
      count: counts.get(category) ?? 0,
      total: round(current.get(category) ?? 0),
      previous: round(previous.get(category) ?? 0),
      average: round(avg((p) => p.get(category) ?? 0)),
      budget: budgets[category] ?? null,
    }))
    .filter((c) => c.total !== 0 || c.budget !== null)
    .sort((a, b) => b.total - a.total || (b.budget ?? 0) - (a.budget ?? 0));

  const rows = byMonth.get(target.key) ?? [];
  const spends = rows.filter((c) => c.kind === "spend");

  const merchants = new Map<string, { total: number; count: number }>();
  for (const c of spends) {
    const e = merchants.get(c.merchant) ?? { total: 0, count: 0 };
    e.total -= c.txn.amount;
    e.count += 1;
    merchants.set(c.merchant, e);
  }

  const budgetValues = Object.values(budgets);

  const report: Report = {
    month: target,
    previousMonth: prev,
    total: round(sum(current)),
    previousTotal: round(sum(previous)),
    averageTotal: round(avg(sum)),
    hasPrevious: byMonth.has(prev.key),
    historyMonths: history.length,
    totalBudget: budgetValues.length ? budgetValues.reduce((s, v) => s + v, 0) : null,
    budgetedSpend: round(categories.filter((c) => c.budget !== null).reduce((s, c) => s + c.total, 0)),
    income: round(rows.filter((c) => c.kind === "income").reduce((s, c) => s + c.txn.amount, 0)),
    categories,
    topMerchants: [...merchants]
      .map(([name, v]) => ({ name, total: round(v.total), count: v.count }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8),
    biggestPurchases: spends
      .map((c) => ({ date: c.txn.date, name: c.merchant, amount: round(-c.txn.amount), category: c.category }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5),
    transactionCount: spends.length,
    trend: Array.from({ length: 12 }, (_, i) => {
      const m = shift(target, i - 11);
      return { month: m, total: round(sum(spendByCategory(m.key))), hasData: byMonth.has(m.key) };
    }),
  };

  return { report, rows };
}
