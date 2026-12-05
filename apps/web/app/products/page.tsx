import type { Metadata } from "next";
import Link from "next/link";
import { brand, products, statusLabel, type Product } from "@guildco/brand";
import { Nav, Footer, Arrow } from "@/components/chrome";
import { Spotlight } from "@/components/spotlight";

export const metadata: Metadata = {
  title: `Products: ${brand.name}`,
  description: `Every app in the ${brand.name} suite: what it does today, what's next, and where the code lives.`,
};

export default function Products() {
  return (
    <>
      <Nav />
      <main className="relative isolate">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(55%_80%_at_50%_0%,rgb(61_123_209/0.14),transparent)]"
        />
        <div className="mx-auto max-w-6xl px-6 pb-28 pt-36 sm:px-8 sm:pt-44">
          <h1 className="rise max-w-[14ch] text-[clamp(2.8rem,6.4vw,5rem)] font-bold leading-[0.98] tracking-[-0.045em]">
            The {brand.name} suite
          </h1>
          <p
            className="rise mt-6 max-w-[52ch] text-[clamp(1.05rem,1.6vw,1.2rem)] leading-relaxed text-muted"
            style={{ animationDelay: "120ms" }}
          >
            Apps that are useful on their own from day one, and better together.
            Here’s what each one does today, what’s coming next, and where the
            code lives.
          </p>

          <nav aria-label="Products" className="rise mt-10 flex flex-wrap gap-3" style={{ animationDelay: "200ms" }}>
            {products.map((p) => (
              <a
                key={p.slug}
                href={`#${p.slug}`}
                className="rounded-full border border-line-strong px-4 py-2 text-[14px] font-medium text-muted transition-colors hover:border-ink/40 hover:text-ink"
              >
                {p.name}
              </a>
            ))}
          </nav>

          <div className="mt-16 space-y-8 sm:mt-20">
            {products.map((p) => (
              <ProductSection key={p.slug} product={p} />
            ))}
          </div>

          <p className="mt-16 text-[15px] text-muted">
            More in the workshop.{" "}
            <Link href="/#community" className="font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
              Build one with us
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}

function ProductSection({ product: p }: { product: Product }) {
  const live = p.status === "in-use";
  return (
    <section id={p.slug} className="scroll-mt-28">
      <Spotlight className="overflow-hidden rounded-3xl border border-line">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
          {/* Identity */}
          <div className="flex flex-col border-b border-line lg:border-b-0 lg:border-r">
            <div className="relative h-60 overflow-hidden border-b border-line bg-ground-2 sm:h-64">
              {p.slug === "expense-digest" ? <ReceiptArt /> : <BoardArt />}
            </div>
            <div className="flex flex-1 flex-col p-8 sm:p-10">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                <h2 className="text-[28px] font-bold tracking-[-0.03em]">{p.name}</h2>
                <StatusPill live={live} label={statusLabel[p.status]} />
              </div>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-[1.7] text-muted">{p.summary}</p>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
                {p.repo ? (
                  <a
                    href={p.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-2.5 text-[14px] font-bold text-ground transition-colors hover:bg-white"
                  >
                    <GitHubIcon />
                    View on GitHub
                    <Arrow className="h-3.5 w-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2.5 rounded-full border border-dashed border-line-strong px-5 py-2.5 text-[14px] font-medium text-faint">
                    <GitHubIcon />
                    Repository going public soon
                  </span>
                )}
                {p.href ? (
                  <Link
                    href={p.href}
                    className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-2.5 text-[14px] font-medium text-ink transition-colors hover:border-ink/40"
                  >
                    Product page
                    <Arrow className="h-3.5 w-3.5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                  </Link>
                ) : null}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="p-8 sm:p-10">
            <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-faint">How it works today</h3>
            <ol className="mt-5 space-y-4">
              {p.today.map((step, i) => (
                <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-3 text-[15.5px] leading-[1.65] text-muted">
                  <span className="mt-[0.15em] grid h-6 w-6 place-items-center rounded-full border border-line-strong text-[12px] font-bold text-ink tabular-nums">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <h3 className="mt-12 text-[13px] font-bold uppercase tracking-[0.08em] text-faint">Coming up</h3>
            <ul className="relative mt-5 space-y-6 border-l border-line pl-6">
              {p.roadmap.map((r) => {
                const next = r.stage === "next";
                return (
                  <li key={r.title} className="relative">
                    <span
                      aria-hidden
                      className={`absolute -left-[29px] top-[0.45em] h-[9px] w-[9px] rounded-full ${
                        next
                          ? "bg-glow-soft shadow-[0_0_0_4px_rgb(16_17_21),0_0_14px_2px_rgb(61_123_209/0.6)]"
                          : "border border-faint bg-surface shadow-[0_0_0_4px_rgb(16_17_21)]"
                      }`}
                    />
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <p className="text-[17px] font-bold tracking-[-0.01em] text-ink">{r.title}</p>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                          next ? "bg-[rgb(61_123_209/0.14)] text-glow-soft" : "bg-white/[0.06] text-muted"
                        }`}
                      >
                        {next ? "In progress" : "Planned"}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-[52ch] text-[15px] leading-[1.65] text-muted">{r.detail}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Spotlight>
    </section>
  );
}

function StatusPill({ live, label }: { live: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12.5px] font-medium ${
        live ? "border-[rgb(61_123_209/0.4)] text-glow-soft" : "border-line-strong text-muted"
      }`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 rounded-full ${live ? "bg-glow shadow-[0_0_8px_rgb(61_123_209)]" : "bg-faint"}`}
      />
      {label}
    </span>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

/* Illustrative art, not real data. */
function ReceiptArt() {
  const rows = [62, 88, 40, 72, 54];
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="absolute bottom-[-40%] h-[260px] w-[420px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(61_123_209/0.35),transparent)]" />
      <div className="relative w-48 -rotate-[4deg] rounded-xl bg-[linear-gradient(180deg,#fbf8f4,#efe9e1)] p-5 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)]">
        <div className="h-2 w-16 rounded-full bg-[#1b1c20]/80" />
        <div className="mt-4 space-y-2.5">
          {rows.map((w, i) => (
            <div key={i} className="flex items-center justify-between gap-3">
              <div className="h-1.5 rounded-full bg-[#1b1c20]/25" style={{ width: `${w}%` }} />
              <div className="h-1.5 w-8 rounded-full bg-[#1b1c20]/40" />
            </div>
          ))}
        </div>
        <div className="mt-4 border-t border-dashed border-[#1b1c20]/25 pt-3">
          <div className="flex justify-between">
            <div className="h-2 w-10 rounded-full bg-[#1b1c20]/70" />
            <div className="h-2 w-12 rounded-full bg-[#0f4c81]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function BoardArt() {
  const cols = [[true, false], [true, true], [false]];
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="absolute bottom-[-40%] h-[260px] w-[420px] rounded-[50%] bg-[radial-gradient(closest-side,rgb(150_160_255/0.22),transparent)]" />
      <div className="relative grid w-[78%] grid-cols-3 gap-3 rounded-2xl border border-line-strong bg-[rgb(255_255_255/0.03)] p-3 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] backdrop-blur">
        {cols.map((c, ci) => (
          <div key={ci} className="space-y-2">
            <div className="h-1.5 w-10 rounded-full bg-white/20" />
            {c.map((agent, i) => (
              <div key={i} className="rounded-lg border border-line bg-[rgb(255_255_255/0.04)] p-2.5">
                <div className="h-1.5 w-[80%] rounded-full bg-white/35" />
                <div className="mt-1.5 h-1.5 w-[55%] rounded-full bg-white/15" />
                <div className="mt-2.5 flex items-center gap-1.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${agent ? "bg-glow-soft shadow-[0_0_8px_rgb(61_123_209)]" : "border border-white/40"}`} />
                  <div className="h-1 w-7 rounded-full bg-white/15" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
