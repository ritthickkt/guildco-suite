"use client";

import { useActionState, useState } from "react";
import { updateBudgets } from "@/app/actions";
import { aud } from "@/lib/format";
import { Button, Card } from "./ui";

interface Row {
  category: string;
  budget: number | null;
  spent: number;
  average: number;
}

export function BudgetForm({ rows, monthShort, showAverage }: { rows: Row[]; monthShort: string; showAverage: boolean }) {
  const [message, action, pending] = useActionState(updateBudgets, null);
  const [values, setValues] = useState(() => Object.fromEntries(rows.map((r) => [r.category, r.budget?.toString() ?? ""])));
  const total = Object.values(values).reduce((s, v) => s + (Number(v) || 0), 0);

  return (
    <form action={action}>
      <Card className="overflow-hidden !p-0">
        <div className="grid grid-cols-[1fr_8rem] gap-4 border-b border-line px-5 py-3 text-[12.5px] font-medium text-ink-3 sm:grid-cols-[1fr_6rem_6rem_8rem] sm:px-6">
          <span>Category</span>
          <span className="hidden text-right sm:block">{monthShort}</span>
          <span className="hidden text-right sm:block">{showAverage ? "Average" : ""}</span>
          <span className="text-right">Budget</span>
        </div>
        <ul className="divide-y divide-line">
          {rows.map((r) => {
            const budget = Number(values[r.category]) || 0;
            const over = values[r.category] !== "" && r.spent > budget;
            return (
              <li key={r.category} className="grid grid-cols-[1fr_8rem] items-center gap-4 px-5 py-2.5 sm:grid-cols-[1fr_6rem_6rem_8rem] sm:px-6">
                <label htmlFor={`b-${r.category}`} className="text-[14px] font-medium">
                  {r.category}
                  <span className="num block text-[12.5px] font-normal text-ink-3 sm:hidden">
                    {monthShort} {aud(r.spent)}
                    {showAverage && ` · avg ${aud(r.average)}`}
                  </span>
                </label>
                <span className={`num hidden text-right text-[14px] sm:block ${over ? "font-medium text-over" : "text-ink-2"}`}>{aud(r.spent)}</span>
                <span className="num hidden text-right text-[14px] text-ink-3 sm:block">{showAverage ? aud(r.average) : ""}</span>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[14px] text-ink-3">$</span>
                  <input
                    id={`b-${r.category}`}
                    name={`budget:${r.category}`}
                    inputMode="decimal"
                    value={values[r.category]}
                    onChange={(e) => setValues((v) => ({ ...v, [r.category]: e.target.value }))}
                    placeholder="—"
                    className="num w-full rounded-full border border-line-strong bg-ground-2 py-1.5 pr-3.5 pl-7 text-right text-[14px] font-medium transition-colors hover:border-white/25 focus:border-glow-soft focus:outline-none"
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-ground-2/60 px-5 py-4 sm:px-6">
          <span className="text-[14px] text-ink-2">
            Total <span className="num text-[17px] font-bold text-ink">{aud(total)}</span>
            <span className="text-ink-3"> / month</span>
          </span>
          <div className="flex items-center gap-3">
            {message && (
              <span role="status" className={`text-[14px] font-medium ${message === "Saved" ? "text-good" : "text-over"}`}>
                {message}
              </span>
            )}
            <Button disabled={pending}>{pending ? "Saving…" : "Save budgets"}</Button>
          </div>
        </div>
      </Card>
    </form>
  );
}
