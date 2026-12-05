"use client";

import { useOptimistic, useTransition } from "react";
import { setMerchantCategory } from "@/app/actions";
import { CATEGORIES } from "@/lib/categorise";

const RESET = "__reset__";

export function CategorySelect({
  merchantKey,
  merchant,
  category,
  ruled,
}: {
  merchantKey: string;
  merchant: string;
  category: string;
  ruled: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(category);

  return (
    <select
      value={optimistic}
      disabled={pending}
      title={ruled ? `Your rule: all “${merchant}” transactions` : "Automatic. Change it to set a rule for this merchant"}
      aria-label={`Category for ${merchant}`}
      onChange={(e) => {
        const value = e.target.value;
        startTransition(async () => {
          if (value !== RESET) setOptimistic(value);
          await setMerchantCategory(merchantKey, value === RESET ? null : value);
        });
      }}
      className={`select w-full max-w-48 cursor-pointer rounded-full border py-1 pl-3 text-[12.5px] font-medium transition-colors focus:border-glow-soft focus:outline-none ${
        ruled ? "border-[rgb(61_123_209/0.45)] bg-[rgb(61_123_209/0.1)] text-glow-soft" : "border-line-strong bg-ground-2 hover:border-white/25"
      } ${optimistic === "Other" ? "text-ink-3" : ""} disabled:opacity-60`}
    >
      {CATEGORIES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
      {ruled && <option value={RESET}>Back to automatic</option>}
    </select>
  );
}
