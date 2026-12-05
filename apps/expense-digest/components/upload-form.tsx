"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { uploadStatements, type UploadResult } from "@/app/actions";
import { shortDate } from "@/lib/format";
import { Button, Card, linkClass } from "./ui";
import { Arrive } from "./motion";

export function UploadForm() {
  const [result, action, pending] = useActionState<UploadResult | null, FormData>(uploadStatements, null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const pick = (list: FileList | null) => {
    const csvs = Array.from(list ?? []).filter((f) => /\.(csv|pdf)$/i.test(f.name));
    setFiles(csvs);
    if (input.current && list) {
      const dt = new DataTransfer();
      csvs.forEach((f) => dt.items.add(f));
      input.current.files = dt.files;
    }
  };

  const added = result?.files.reduce((s, f) => s + f.added, 0) ?? 0;
  const latestMonth = result?.files
    .map((f) => f.to)
    .filter(Boolean)
    .sort()
    .at(-1)
    ?.slice(0, 7);

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-3">
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-16 text-center transition-[background-color,border-color] duration-300 ease-out-expo has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-glow-soft ${
            dragging ? "border-glow bg-[rgb(61_123_209/0.10)]" : "border-white/20 bg-surface hover:border-white/35 hover:bg-surface-2"
          }`}
        >
          <input
            ref={input}
            type="file"
            name="files"
            accept=".csv,text/csv,.pdf,application/pdf"
            multiple
            className="sr-only"
            onChange={(e) => pick(e.target.files)}
          />
          {files.length ? (
            <>
              <UploadGlyph />
              <span className="mt-4 text-[16px] font-bold">
                {files.length} file{files.length === 1 ? "" : "s"} ready
              </span>
              <span className="mt-1 max-w-full truncate text-[14px] text-ink-2">{files.map((f) => f.name).join(", ")}</span>
            </>
          ) : (
            <>
              <UploadGlyph />
              <span className="mt-4 text-[16px] font-bold">Drop statements here</span>
              <span className="mt-1 text-[14px] text-ink-2">CSV exports or CommBank PDF summaries, or click to choose</span>
            </>
          )}
        </label>
        <div className="flex justify-end">
          <Button disabled={!files.length || pending}>{pending ? "Importing…" : "Import"}</Button>
        </div>
      </form>

      {result && (
        <Arrive id={result.files.map((f) => `${f.name}:${f.added}`).join("|")}>
        <Card>
          <h2 className="text-[16px] font-bold tracking-[-0.01em]">{added ? `Added ${added} new transaction${added === 1 ? "" : "s"}` : "Nothing new to add"}</h2>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            {result.files.map((f, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5">
                <span className="font-medium">{f.name}</span>
                {f.error ? (
                  <span className="text-over">{f.error}</span>
                ) : (
                  <span className="num text-[13px] text-ink-2">
                    {f.from && `${shortDate(f.from)} – ${shortDate(f.to!)} · `}
                    {f.added} new, {f.parsed - f.added} already stored
                  </span>
                )}
              </li>
            ))}
          </ul>
          {added > 0 && latestMonth && (
            <div className="mt-5 flex flex-wrap gap-5 text-[14px]">
              <Link href={`/?month=${latestMonth}`} className={linkClass}>
                View dashboard
              </Link>
              <Link href={`/transactions?month=${latestMonth}&category=Other`} className={linkClass}>
                Review uncategorised
              </Link>
            </div>
          )}
        </Card>
        </Arrive>
      )}
    </div>
  );
}

function UploadGlyph() {
  return (
    <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line-strong bg-ground-2 text-glow-soft">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14" />
      </svg>
    </span>
  );
}
