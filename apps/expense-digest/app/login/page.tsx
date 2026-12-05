import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { PoweredBy } from "@/components/ui";

export const metadata: Metadata = { title: "Log in" };

/** Torn bottom edge of the till roll: a row of small triangles cut out of the paper. */
const tear = {
  WebkitMaskImage:
    "linear-gradient(#000,#000), conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0)",
  WebkitMaskSize: "100% calc(100% - 7px), 14px 7px",
  WebkitMaskPosition: "top, bottom",
  WebkitMaskRepeat: "no-repeat, repeat-x",
  maskImage: "linear-gradient(#000,#000), conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0)",
  maskSize: "100% calc(100% - 7px), 14px 7px",
  maskPosition: "top, bottom",
  maskRepeat: "no-repeat, repeat-x",
} as const;

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[520px] w-[720px] -translate-x-1/2 -translate-y-[38%] rounded-[50%] bg-[radial-gradient(closest-side,rgb(61_123_209/0.30),transparent)]"
      />
      <div className="rise w-full max-w-[340px] drop-shadow-[0_30px_50px_rgb(0_0_0/0.7)]">
        <div style={tear} className="bg-paper px-7 pb-10 pt-8 font-receipt text-paper-ink">
          <h1 className="text-center text-[18px] font-bold tracking-[0.22em]">EXPENSE DIGEST</h1>
          <p className="mt-1.5 text-center text-[11px] tracking-[0.18em] text-paper-faded">PRIVATE · ONE KEY HOLDER</p>
          <div aria-hidden className="my-5 border-t border-dashed border-paper-ink/30" />
          <Suspense>
            <LoginForm next={searchParams.then((p) => (typeof p.next === "string" ? p.next : "/"))} />
          </Suspense>
          <div aria-hidden className="mt-6 border-t border-dashed border-paper-ink/30" />
          <p className="mt-4 text-center text-[11px] tracking-[0.18em] text-paper-faded">THANK YOU · COME AGAIN</p>
        </div>
      </div>
      <PoweredBy className="rise mt-10 [animation-delay:150ms]" />
    </div>
  );
}
