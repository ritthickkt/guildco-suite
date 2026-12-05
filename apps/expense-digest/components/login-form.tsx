"use client";

import { use, useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm({ next }: { next: Promise<string> }) {
  const nextPath = use(next);
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="next" value={nextPath} />
      <label className="block text-[11px] tracking-[0.16em] text-paper-faded" htmlFor="password">
        PASSWORD
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoFocus
        required
        autoComplete="current-password"
        aria-invalid={!!error}
        aria-describedby={error ? "login-error" : undefined}
        className="w-full rounded-md border border-paper-ink/20 bg-white px-3 py-2.5 text-[14px] text-paper-ink caret-classic transition-colors focus:border-classic focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-classic"
      />
      {error && (
        <p id="login-error" className="text-[12px] text-[#b42318]">
          {error}
        </p>
      )}
      <button
        disabled={pending}
        className="w-full rounded-md bg-paper-ink py-2.5 text-[13px] font-bold tracking-[0.18em] text-paper transition-colors hover:bg-classic focus-visible:outline-classic disabled:opacity-60"
      >
        {pending ? "CHECKING…" : "ENTER"}
      </button>
    </form>
  );
}
