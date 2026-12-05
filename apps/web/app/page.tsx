import Link from "next/link";
import { brand } from "@guildco/brand";
import { Nav, Footer, PrimaryButton, Arrow } from "@/components/chrome";
import { Structure } from "@/components/structure";
import { Spotlight } from "@/components/spotlight";

const principles = [
  {
    icon: <IconSolo />,
    title: "Built for one",
    body: "Jira and Confluence assume a company: admins, permissions, seats. Working alone, you get the overhead without the payoff. Guild & Co starts from one person.",
  },
  {
    icon: <IconLoop />,
    title: "Used before it ships",
    body: "Every app starts as something I needed, and I run it on my own life first. Expense Digest has been sorting my own spending since before this page existed.",
  },
  {
    icon: <IconAgents />,
    title: "Agents on the team",
    body: "AI agents plan, write and review. Here they’re teammates with the same context you have, not plugins bolted on the side.",
  },
  {
    icon: <IconKey />,
    title: "Your data, your call",
    body: "Exportable, deletable, private. Personal tools shouldn’t hold your life hostage to a subscription.",
  },
];

const steps = [
  { title: "Propose", body: "Pitch an app that’s minimal, useful to one person on day one, and respectful of their data." },
  { title: "Review", body: "Proposals go through one approved channel. Code, privacy and fit are reviewed in the open." },
  { title: "Featured", body: "Accepted apps join the suite, with you credited on the contributors page." },
];

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <Horizon />
          <div className="mx-auto max-w-6xl px-6 pt-32 text-center sm:px-8 sm:pt-36">
            <h1 className="rise mx-auto max-w-[17ch] text-[clamp(2.7rem,6.4vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.045em]">
              Software for the engineer who works alone.
            </h1>
            <p
              className="rise mx-auto mt-7 max-w-[46ch] text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed text-muted"
              style={{ animationDelay: "120ms" }}
            >
              {brand.name} is a suite of connected apps for individual engineers
              and anyone who wants to do more with less. Built by one engineer,
              in the open.
            </p>
            <div
              className="rise mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6"
              style={{ animationDelay: "220ms" }}
            >
              <PrimaryButton href="/products">View products</PrimaryButton>
              <Link
                href="#story"
                className="group inline-flex items-center gap-2 px-2 py-3 text-[15px] font-medium text-muted transition-colors hover:text-ink"
              >
                Read the story
                <Arrow className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
          <div
            className="rise relative mx-auto mt-4 w-[min(92vw,560px)] sm:mt-2"
            style={{ animationDelay: "320ms" }}
          >
            <Structure />
          </div>
        </section>

        {/* Story */}
        <section id="story" className="scroll-mt-28 border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-14 px-6 py-28 sm:px-8 sm:py-36 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
            <h2 className="text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.035em]">
              Most software for engineers is built for teams and sold by the
              seat. <span className="text-faint">I wanted tools that fit one person.</span>
            </h2>
            <div className="space-y-6 text-[17px] leading-[1.75] text-muted lg:pt-3">
              <p>
                <span className="font-medium text-ink">I’m {brand.founder.name.split(" ")[0]}, a software engineer.</span>{" "}
                I build production systems for a living and spend the rest of my
                time building the tools I wish existed.
              </p>
              <p>
                Fast, quiet, connected to each other, and honest about my data.
                I build them one at a time and use each one myself before it
                ships. {brand.name} is where they live.
              </p>
              <p className="flex items-center gap-3 pt-4 text-[15px]">
                <span aria-hidden className="h-px w-8 bg-line-strong" />
                <span>
                  <span className="font-bold text-ink">{brand.founder.name}</span>
                  <span className="text-faint"> · {brand.founder.role}</span>
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="border-t border-line">
          <div className="mx-auto max-w-6xl px-6 py-28 sm:px-8 sm:py-36">
            <h2 className="max-w-[18ch] text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.035em]">
              Why {brand.name} exists
            </h2>
            <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
              {principles.map((p) => (
                <Spotlight key={p.title} className="p-8 sm:p-10">
                  <div className="grid h-11 w-11 place-items-center rounded-xl border border-line-strong bg-[linear-gradient(180deg,rgb(255_255_255/0.08),rgb(255_255_255/0.02))] text-glow-soft">
                    {p.icon}
                  </div>
                  <h3 className="mt-8 text-[22px] font-bold tracking-[-0.02em]">{p.title}</h3>
                  <p className="mt-3 max-w-[44ch] text-[16px] leading-[1.7] text-muted">{p.body}</p>
                </Spotlight>
              ))}
            </div>
          </div>
        </section>

        {/* Community */}
        <section id="community" className="scroll-mt-28 border-t border-line">
          <div className="mx-auto max-w-6xl px-6 py-28 sm:px-8 sm:py-36">
            <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-end">
              <h2 className="max-w-[16ch] text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.04] tracking-[-0.035em]">
                Built in the open, with the community.
              </h2>
              <p className="max-w-[48ch] text-[17px] leading-[1.75] text-muted">
                A community of people who care about minimalism, productivity
                and efficiency. Open-source contributors are welcome, and the
                best apps they build can join the suite.
              </p>
            </div>

            <ol className="relative mt-20 grid gap-12 sm:grid-cols-3 sm:gap-8">
              <span
                aria-hidden
                className="absolute left-[5px] top-2 hidden h-px w-[calc(100%-10px)] bg-[linear-gradient(90deg,rgb(61_123_209/0.7),rgb(255_255_255/0.12)_70%)] sm:block"
              />
              {steps.map((s) => (
                <li key={s.title} className="relative">
                  <span
                    aria-hidden
                    className="relative block h-[11px] w-[11px] rounded-full bg-glow-soft shadow-[0_0_0_4px_rgb(6_7_8),0_0_18px_2px_rgb(61_123_209/0.6)]"
                  />
                  <h3 className="mt-7 text-[20px] font-bold tracking-[-0.02em]">{s.title}</h3>
                  <p className="mt-2 max-w-[34ch] text-[16px] leading-[1.7] text-muted">{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="mt-20 flex flex-col gap-6 rounded-3xl border border-dashed border-line-strong p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="flex items-center gap-5">
                <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-faint">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                </span>
                <div>
                  <p className="text-[18px] font-bold tracking-[-0.01em]">Featured contributors</p>
                  <p className="mt-1 text-[15px] text-muted">
                    No one yet. This seat is open for the first app built with us.
                  </p>
                </div>
              </div>
              <p className="text-[14px] text-faint sm:text-right">
                Proposals open with the
                <br className="hidden sm:block" /> first public repository.
              </p>
            </div>
          </div>
        </section>

        {/* End goal */}
        <section className="relative isolate overflow-hidden border-t border-line">
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-[-55%] -z-10 mx-auto h-[620px] w-[1200px] max-w-[160vw] rounded-[50%] bg-[radial-gradient(closest-side,rgb(61_123_209/0.28),rgb(61_123_209/0.08)_55%,transparent)]"
          />
          <div className="mx-auto max-w-4xl px-6 py-32 text-center sm:px-8 sm:py-44">
            <h2 className="mx-auto max-w-[16ch] text-[clamp(2.3rem,5.4vw,4.4rem)] font-bold leading-[1.0] tracking-[-0.04em]">
              A small company, built to last.
            </h2>
            <p className="mx-auto mt-7 max-w-[50ch] text-[17px] leading-[1.75] text-muted">
              Not a unicorn. A sustainable, independent business: tools people
              pay for because they’re worth it, made by a team small enough to
              answer every email.
            </p>
            <div className="mt-11 flex justify-center">
              <PrimaryButton href="/products">View products</PrimaryButton>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Horizon() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
      {/* top wash */}
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_100%_at_50%_0%,rgb(255_255_255/0.06),transparent)]" />
      {/* the horizon: a vast lit planet edge under the fold */}
      <div className="absolute left-1/2 top-[min(72vh,640px)] h-[1400px] w-[2400px] -translate-x-1/2 rounded-[50%] border-t border-[rgb(181_207_242/0.55)] bg-[radial-gradient(50%_40%_at_50%_0%,rgb(61_123_209/0.22),rgb(11_12_15)_70%)] shadow-[0_-30px_120px_-10px_rgb(61_123_209/0.35),inset_0_30px_80px_-30px_rgb(160_192_238/0.35)]" />
      {/* bloom where the fold meets the horizon */}
      <div className="absolute left-1/2 top-[min(64vh,580px)] h-[260px] w-[720px] max-w-[120vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgb(77_138_222/0.35),transparent)] blur-2xl" />
    </div>
  );
}

function IconSolo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="9" r="3.5" />
      <path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5" />
    </svg>
  );
}
function IconLoop() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12a8 8 0 0 1-13.7 5.6M4 12a8 8 0 0 1 13.7-5.6" />
      <path d="M18 3v4h-4M6 21v-4h4" />
    </svg>
  );
}
function IconAgents() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <rect x="3" y="4" width="7" height="7" rx="2" />
      <rect x="14" y="13" width="7" height="7" rx="2" />
      <path d="M10 7.5h3.5a2 2 0 0 1 2 2V13" />
    </svg>
  );
}
function IconKey() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="10" width="16" height="10" rx="2.5" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
