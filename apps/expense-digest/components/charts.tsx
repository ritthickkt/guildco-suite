import Link from "next/link";
import type { CategoryLine, Report } from "@/lib/report";
import { aud, pctChange } from "@/lib/format";
import { Trend } from "./ui";
import { Grow } from "./motion";

/** Hover/focus tooltip. Pure CSS so these charts stay server components. */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden w-max max-w-56 -translate-x-1/2 rounded-xl border border-line-strong bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-ink shadow-[0_12px_32px_-8px_rgb(0_0_0/0.7)] group-hover:block group-focus-visible:block"
    >
      {children}
    </span>
  );
}

function Delta({ current, base, label }: { current: number; base: number; label: string }) {
  const p = pctChange(current, base);
  if (p === null) return null;
  return (
    <div className="flex items-center gap-1 text-ink-2">
      <Trend up={p > 0} className="h-2 w-2" /> {Math.abs(p).toFixed(0)}% {label} ({aud(base)})
    </div>
  );
}

/**
 * Spend per category as horizontal bars on a shared scale, with the budget as a tick.
 * One hue for spend; over-budget switches to the critical colour AND says so in text.
 */
export function CategoryBars({ lines, report }: { lines: CategoryLine[]; report: Report }) {
  const max = Math.max(1, ...lines.map((l) => Math.max(l.total, l.budget ?? 0)));
  return (
    <ul className="-my-1.5 space-y-1">
      {lines.map((l, i) => {
        const over = l.budget !== null && l.total > l.budget;
        const width = (Math.max(0, l.total) / max) * 100;
        return (
          <li key={l.category}>
            <Link
              href={`/transactions?month=${report.month.key}&category=${encodeURIComponent(l.category)}`}
              className="group relative -mx-2 block rounded-xl px-2 py-1.5 transition-colors hover:bg-white/[0.03]"
            >
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[14px]">
                <span className="truncate">{l.category}</span>
                <span className="num shrink-0 text-ink-2">
                  <span className="font-bold text-ink">{aud(l.total)}</span>
                  {l.budget !== null && <span> / {aud(l.budget)}</span>}
                  {over && <span className="ml-1.5 font-medium text-over">over by {aud(l.total - l.budget!)}</span>}
                </span>
              </div>
              <div className="relative h-2 rounded-full bg-track">
                <Grow
                  axis="x"
                  index={i}
                  className={`absolute inset-y-0 left-0 rounded-full ${over ? "bg-over" : "bg-bar"}`}
                  style={{ width: `${width}%` }}
                />
                {l.budget !== null && (
                  <div
                    className="absolute -inset-y-1 w-0.5 rounded-full bg-ink"
                    style={{ left: `calc(${(l.budget / max) * 100}% - 1px)` }}
                    aria-hidden
                  />
                )}
              </div>
              <Tip>
                <div className="mb-0.5 font-bold">{l.category}</div>
                <div className="num">
                  {aud(l.total, true)} across {l.count} purchase{l.count === 1 ? "" : "s"}
                </div>
                {l.budget !== null && (
                  <div className="num text-ink-2">
                    {over ? `${aud(l.total - l.budget)} over` : `${aud(l.budget - l.total)} left`} of {aud(l.budget)}
                  </div>
                )}
                {report.hasPrevious && <Delta current={l.total} base={l.previous} label={`vs ${report.previousMonth.short}`} />}
                {report.historyMonths > 0 && <Delta current={l.total} base={l.average} label="vs avg" />}
              </Tip>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** 12-month spend as columns. The selected month is emphasised; click a column to open that month. */
export function TrendChart({ report }: { report: Report }) {
  const { trend } = report;
  const max = Math.max(1, ...trend.map((t) => t.total)) * 1.08;
  const ticks = [0, 0.5, 1].map((f) => Math.round((max * f) / 100) * 100);

  return (
    <div className="flex gap-2 pt-3">
      {/* y-axis */}
      <div className="num relative h-44 w-11 shrink-0 text-right text-[11.5px] text-ink-3">
        {ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(t / max) * 100}%` }}>
            {t >= 1000 ? `$${(t / 1000).toFixed(t % 1000 ? 1 : 0)}k` : `$${t}`}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-44">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px] sm:gap-1">
            {trend.map((t, i) => {
              const selected = t.month.key === report.month.key;
              return (
                <Link
                  key={t.month.key}
                  href={`/?month=${t.month.key}`}
                  className="group relative flex h-full flex-1 items-end justify-center rounded-sm"
                  aria-label={`${t.month.label}: ${t.hasData ? aud(t.total) : "no data"}`}
                >
                  {t.hasData ? (
                    <Grow
                      axis="y"
                      index={i}
                      className={`w-full max-w-9 rounded-t-[5px] ${selected ? "bg-bar shadow-[0_-6px_24px_-6px_rgb(61_123_209/0.7)]" : "bg-bar-soft group-hover:bg-bar/60"}`}
                      style={{ height: `${Math.max(1, (t.total / max) * 100)}%` }}
                    />
                  ) : (
                    <div className="h-px w-full max-w-9 bg-line" />
                  )}
                  <Tip>
                    <div className="font-bold">{t.month.label}</div>
                    <div className="num">{t.hasData ? aud(t.total, true) : "No statement uploaded"}</div>
                  </Tip>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="mt-1.5 flex gap-[2px] sm:gap-1">
          {trend.map((t) => (
            <span
              key={t.month.key}
              className={`flex-1 text-center text-[11.5px] ${t.month.key === report.month.key ? "font-bold text-ink" : "text-ink-3"}`}
            >
              {t.month.short.slice(0, 1)}
              <span className="hidden sm:inline">{t.month.short.slice(1)}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
