"use client";

import { useState, useTransition } from "react";
import { generateNotes, sendReceiptNow } from "@/app/actions";
import { Button, Card } from "./ui";

export function ReceiptActions({
  monthKey,
  hasNotes,
  notesAt,
  canAi,
  canSend,
}: {
  monthKey: string;
  hasNotes: boolean;
  notesAt: string | null;
  canAi: boolean;
  canSend: boolean;
}) {
  const [busy, setBusy] = useState<"notes" | "send" | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [, startTransition] = useTransition();

  const run = (kind: "notes" | "send") =>
    startTransition(async () => {
      setBusy(kind);
      setStatus(null);
      const res = kind === "notes" ? await generateNotes(monthKey) : await sendReceiptNow(monthKey);
      const message = "message" in res && typeof res.message === "string" ? res.message : "Notes updated";
      setStatus(res.error ? { ok: false, text: res.error } : { ok: true, text: message });
      setBusy(null);
    });

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-[15px] font-bold tracking-[-0.01em]">Cashier’s notes</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-2">
          {!canAi ? "Add ANTHROPIC_API_KEY to enable the AI-written summary." : hasNotes ? `Written by Claude, ${notesAt}.` : "Not written yet. Sending will write them."}
        </p>
      </div>
      <div className="space-y-2.5">
      <Button variant="secondary" className="w-full" disabled={!canAi || busy !== null} onClick={() => run("notes")}>
        {busy === "notes" ? "Writing… (up to a minute)" : hasNotes ? "Rewrite notes" : "Write notes"}
      </Button>
      <Button className="w-full" disabled={!canSend || busy !== null} onClick={() => run("send")}>
        {busy === "send" ? "Sending…" : "Send this receipt now"}
      </Button>
      </div>
      {!canSend && <p className="text-[13px] leading-relaxed text-ink-2">Add RESEND_API_KEY and REPORT_TO to send emails.</p>}
      {status && (
        <p role="status" className={`text-[13px] font-medium ${status.ok ? "text-good" : "text-over"}`}>
          {status.text}
        </p>
      )}
    </Card>
  );
}
