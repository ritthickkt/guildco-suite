import Link from "next/link";
import { brand } from "@guildco/brand";

/** The app's mark: a receipt on a Classic Blue tile, kin to the suite's "g" tile. */
export function Mark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#0F4C81" />
      <path d="M20 14h24v34l-4-3-4 3-4-3-4 3-4-3-4 3z" fill="#F5F4F1" />
      <path d="M25 23h14M25 29h14M25 35h8" stroke="#0F4C81" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** The suite credit. Quiet by design: this app leads, Guild & Co signs. */
export function PoweredBy({ className = "" }: { className?: string }) {
  const mark = (
    <span className="font-extrabold tracking-[-0.035em] text-ink-2 transition-colors group-hover:text-ink">
      guild<span className="text-glow-soft">&amp;</span>
    </span>
  );
  const body = (
    <>
      Powered by {mark}
      <span className="sr-only"> ({brand.name})</span>
    </>
  );
  const cls = `group inline-flex items-baseline gap-1 text-[12.5px] text-ink-3 ${className}`;
  return brand.site ? (
    <a href={brand.site} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </a>
  ) : (
    <span className={cls}>{body}</span>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</section>;
}

export function CardTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-bold tracking-[-0.01em] whitespace-nowrap">{children}</h2>
      {aside && <div className="text-[12.5px] text-ink-3">{aside}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  children,
  aside,
}: {
  title: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-[1.05] tracking-[-0.035em]">{title}</h1>
        {children && <p className="mt-2.5 max-w-[62ch] text-[15px] leading-relaxed text-ink-2">{children}</p>}
      </div>
      {aside}
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-line bg-surface px-8 pb-10 pt-12 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(closest-side,rgb(61_123_209/0.22),transparent)]"
      />
      <Mark className="relative mx-auto h-11 w-11" />
      <h1 className="relative mt-6 text-[22px] font-bold tracking-[-0.025em]">{title}</h1>
      <p className="relative mt-2.5 text-[15px] leading-relaxed text-ink-2">{children}</p>
      {action && (
        <Link href={action.href} className={`relative mt-7 ${buttonClass("primary")}`}>
          {action.label}
          <Arrow className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-8" aria-busy>
      <div className="h-9 w-56 rounded-full bg-track" />
      <div className="h-32 rounded-2xl bg-track" />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-96 rounded-2xl bg-track lg:col-span-3" />
        <div className="h-96 rounded-2xl bg-track lg:col-span-2" />
      </div>
    </div>
  );
}

export function buttonClass(variant: "primary" | "secondary" = "primary") {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[14px] transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45";
  return variant === "primary"
    ? `${base} bg-ink font-bold text-ground hover:bg-white`
    : `${base} border border-line-strong font-medium text-ink hover:border-white/30 hover:bg-white/[0.04]`;
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  return (
    <button {...props} className={`${buttonClass(variant)} ${className}`}>
      {children}
    </button>
  );
}

/** Text links inside copy: underline that firms up on hover. */
export const linkClass =
  "font-medium text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-ink";

export const inputClass =
  "rounded-full border border-line-strong bg-ground-2 px-4 py-2 text-[14px] text-ink transition-colors hover:border-white/25 focus:border-glow-soft focus:outline-none";

export function Arrow({ className = "h-4 w-4", direction = "right" }: { className?: string; direction?: "right" | "left" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={`${className} ${direction === "left" ? "rotate-180" : ""}`}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/** Small up/down caret for changes; colour and words carry the meaning, the caret only points. */
export function Trend({ up, className = "h-2.5 w-2.5" }: { up: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 10 10" aria-hidden className={`${className} inline-block ${up ? "" : "rotate-180"}`} fill="currentColor">
      <path d="M5 1.5 9 8H1z" />
    </svg>
  );
}
