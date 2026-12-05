"use client";

import { usePathname, useRouter } from "next/navigation";
import { parseMonth } from "@/lib/months";
import { Arrow } from "./ui";

export function MonthPicker({ value, options }: { value: string; options: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const idx = options.indexOf(value);
  const go = (key: string | undefined) => key && router.push(`${pathname}?month=${key}`);
  const step = "grid h-8 w-8 place-items-center rounded-full text-ink-2 transition-colors hover:bg-white/[0.06] hover:text-ink disabled:pointer-events-none disabled:opacity-30";

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-line-strong bg-ground-2 p-1">
      <button aria-label="Previous month" disabled={idx === -1 || idx >= options.length - 1} onClick={() => go(options[idx + 1])} className={step}>
        <Arrow direction="left" className="h-3.5 w-3.5" />
      </button>
      <select
        aria-label="Month"
        value={value}
        onChange={(e) => go(e.target.value)}
        className="select num cursor-pointer rounded-full bg-transparent py-1 pl-2.5 text-[14px] font-bold text-ink focus:outline-none"
      >
        {options.map((k) => (
          <option key={k} value={k}>
            {parseMonth(k)?.label}
          </option>
        ))}
      </select>
      <button aria-label="Next month" disabled={idx <= 0} onClick={() => go(options[idx - 1])} className={step}>
        <Arrow className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
