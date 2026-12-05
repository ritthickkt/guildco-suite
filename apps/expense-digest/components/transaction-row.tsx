"use client";

import { useId, useState, useTransition } from "react";
import { splitTransaction } from "@/app/actions";
import { CATEGORIES, IGNORE } from "@/lib/categorise";
import { aud } from "@/lib/format";
import { CategorySelect } from "./category-select";
import { buttonClass } from "./ui";
import { Expand } from "./motion";

export interface RowPart {
  category: string;
  amount: number; // signed
  ignored: boolean;
}

export interface RowData {
  id: number;
  date: string; // already formatted
  merchant: string;
  merchantKey: string;
  description: string;
  amount: number; // signed, whole transaction
  category: string; // unsplit: its category
  ruled: boolean;
  ignored: boolean;
  parts: RowPart[] | null; // set when split
}

const money = (n: number) => `${n > 0 ? "+" : ""}${aud(Math.abs(n), true)}`;

export function TransactionRow({ row }: { row: RowData }) {
  const [editing, setEditing] = useState(false);
  const panelId = useId();
  const split = row.parts !== null;

  return (
    <li className={`transition-colors ${editing ? "bg-white/[0.025]" : "hover:bg-white/[0.02]"}`}>
      <div
        className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 px-5 py-3 sm:grid-cols-[4.5rem_1fr_12rem_7rem_2rem] sm:px-6 ${
          !split && row.ignored ? "opacity-55" : ""
        }`}
      >
        <span className="num order-3 text-[12.5px] text-ink-3 sm:order-none">{row.date}</span>
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-medium">{row.merchant}</span>
          <span className="block truncate text-[12.5px] text-ink-3" title={row.description}>
            {row.description}
          </span>
        </span>
        <span className="order-4 justify-self-end sm:order-none sm:justify-self-stretch">
          {split ? (
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              aria-expanded={editing}
              aria-controls={panelId}
              className="inline-flex max-w-48 items-center gap-1.5 rounded-full border border-[rgb(61_123_209/0.45)] bg-[rgb(61_123_209/0.1)] px-3 py-1 text-[12.5px] font-medium text-glow-soft transition-colors hover:border-glow"
            >
              <SplitGlyph className="h-3 w-3" />
              Split into {row.parts!.length}
            </button>
          ) : (
            <span className="flex items-center gap-1">
              <CategorySelect merchantKey={row.merchantKey} merchant={row.merchant} category={row.category} ruled={row.ruled} />
              <SplitToggle className="sm:hidden" merchant={row.merchant} editing={editing} controls={panelId} onClick={() => setEditing((v) => !v)} />
            </span>
          )}
        </span>
        <span
          className={`num text-right text-[14px] font-medium ${row.amount > 0 ? "text-good" : ""} ${
            !split && row.ignored ? "line-through decoration-ink-3" : ""
          }`}
        >
          {money(row.amount)}
        </span>
        <span className="order-5 hidden justify-self-end sm:order-none sm:block">
          {!split && <SplitToggle merchant={row.merchant} editing={editing} controls={panelId} onClick={() => setEditing((v) => !v)} />}
        </span>
      </div>

      {split && !editing && (
        <ul className="-mt-1 space-y-1 px-5 pb-3 sm:pl-[calc(4.5rem+2.5rem)] sm:pr-[calc(2rem+2.5rem)]">
          {row.parts!.map((p, i) => (
            <li key={i} className={`flex items-center justify-between gap-3 text-[12.5px] ${p.ignored ? "opacity-55" : ""}`}>
              <span className="flex items-center gap-2 text-ink-2">
                <span aria-hidden className="h-px w-3 bg-line-strong" />
                {p.category}
              </span>
              <span className={`num ${p.amount > 0 ? "text-good" : "text-ink-2"} ${p.ignored ? "line-through" : ""}`}>{money(p.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      <Expand open={editing}>
        <SplitEditor id={panelId} row={row} onDone={() => setEditing(false)} />
      </Expand>
    </li>
  );
}

interface Draft {
  key: number;
  category: string;
  amount: string; // what's typed, always positive
}

function SplitEditor({ id, row, onDone }: { id: string; row: RowData; onDone: () => void }) {
  const total = Math.abs(row.amount);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [nextKey, setNextKey] = useState(10);
  const [parts, setParts] = useState<Draft[]>(() =>
    row.parts
      ? row.parts.map((p, i) => ({ key: i, category: p.category, amount: Math.abs(p.amount).toFixed(2) }))
      : [
          { key: 0, category: row.category, amount: "" },
          { key: 1, category: row.category === "Other" ? "Eating out" : "Other", amount: "" },
        ],
  );

  // Every part but the last is typed; the last takes whatever is left.
  const typed = parts.slice(0, -1).reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const remainder = Math.round((total - typed) * 100) / 100;
  const valid = remainder > 0 && parts.slice(0, -1).every((p) => Number(p.amount) > 0);

  const update = (key: number, patch: Partial<Draft>) => setParts((ps) => ps.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  const save = (list: { category: string; amount: number }[]) =>
    startTransition(async () => {
      const result = await splitTransaction(row.id, list);
      if (result) setError(result);
      else onDone();
    });

  return (
    <div id={id} className="border-t border-line px-5 pb-5 pt-4 sm:pl-[calc(4.5rem+2.5rem)] sm:pr-6">
      <p className="text-[13px] text-ink-2">
        Split <span className="num font-bold text-ink">{aud(total, true)}</span> across categories. The last part takes what’s left.
      </p>
      <ul className="mt-3 space-y-2">
        {parts.map((p, i) => {
          const last = i === parts.length - 1;
          return (
            <li key={p.key} className="flex flex-wrap items-center gap-2">
              <select
                value={p.category}
                onChange={(e) => update(p.key, { category: e.target.value })}
                aria-label={`Category for part ${i + 1}`}
                className="select w-48 rounded-full border border-line-strong bg-ground-2 py-1.5 pl-3 text-[13px] font-medium transition-colors hover:border-white/25 focus:border-glow-soft focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              {last ? (
                <span
                  className={`num w-32 rounded-full border border-dashed px-3 py-1.5 text-right text-[13px] ${
                    remainder > 0 ? "border-line-strong text-ink-2" : "border-over/60 text-over"
                  }`}
                  aria-live="polite"
                >
                  {aud(remainder, true)}
                </span>
              ) : (
                <label className="relative">
                  <span className="sr-only">Amount for part {i + 1}</span>
                  <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-ink-3">
                    $
                  </span>
                  <input
                    inputMode="decimal"
                    value={p.amount}
                    onChange={(e) => update(p.key, { amount: e.target.value.replace(/[^\d.]/g, "") })}
                    placeholder="0.00"
                    autoFocus={i === 0}
                    className="num w-32 rounded-full border border-line-strong bg-ground-2 py-1.5 pl-6 pr-3 text-right text-[13px] transition-colors hover:border-white/25 focus:border-glow-soft focus:outline-none"
                  />
                </label>
              )}
              {parts.length > 2 && (
                <button
                  type="button"
                  onClick={() => setParts((ps) => ps.filter((x) => x.key !== p.key))}
                  aria-label={`Remove part ${i + 1}`}
                  className="grid h-7 w-7 place-items-center rounded-full text-ink-3 transition-colors hover:bg-white/[0.08] hover:text-ink"
                >
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => {
          setParts((ps) => [...ps, { key: nextKey, category: "Other", amount: "" }]);
          setNextKey((k) => k + 1);
        }}
        className="mt-2 text-[13px] font-medium text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
      >
        Add a part
      </button>

      {error && (
        <p role="alert" className="mt-3 text-[13px] text-over">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!valid || pending}
          onClick={() =>
            save(
              parts.map((p, i) => ({ category: p.category, amount: i === parts.length - 1 ? remainder : Number(p.amount) })),
            )
          }
          className={`${buttonClass("primary")} !px-4 !py-1.5 !text-[13px]`}
        >
          {pending ? "Saving…" : "Save split"}
        </button>
        <button type="button" onClick={onDone} className={`${buttonClass("secondary")} !px-4 !py-1.5 !text-[13px]`}>
          Cancel
        </button>
        {row.parts && (
          <button
            type="button"
            disabled={pending}
            onClick={() => save([])}
            className="ml-auto text-[13px] font-medium text-ink-3 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
          >
            Remove split
          </button>
        )}
      </div>
      {row.parts && <p className="mt-3 text-[12px] text-ink-3">Split parts aren’t affected by merchant rules. “{IGNORE}” parts aren’t counted.</p>}
    </div>
  );
}

function SplitToggle({
  merchant,
  editing,
  controls,
  onClick,
  className = "",
}: {
  merchant: string;
  editing: boolean;
  controls: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={editing}
      aria-controls={controls}
      aria-label={`Split ${merchant} across categories`}
      title="Split across categories"
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/[0.08] hover:text-ink ${
        editing ? "bg-white/[0.08] text-ink" : "text-ink-3"
      } ${className}`}
    >
      <SplitGlyph className="h-3.5 w-3.5" />
    </button>
  );
}

function SplitGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2 8h5M7 8c2 0 3-4 7-4M7 8c2 0 3 4 7 4M11.5 2 14 4l-2.5 2M11.5 10l2.5 2-2.5 2" />
    </svg>
  );
}
