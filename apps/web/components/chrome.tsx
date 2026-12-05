import Link from "next/link";
import { brand } from "@guildco/brand";

/**
 * The wordmark: lowercase "guild" ending on an open ampersand, the sentence
 * anyone can finish. Chosen 2026-12-04 (concept 08 of the logo round).
 */
export function Wordmark({ className = "text-[17px]" }: { className?: string }) {
  return (
    <span className={`font-extrabold leading-none tracking-[-0.035em] ${className}`}>
      guild<span className="text-glow-soft">&amp;</span>
      <span className="sr-only"> ({brand.name})</span>
    </span>
  );
}

export function Arrow({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={className}
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

const links = [
  { href: "/products", label: "Products" },
  { href: "/#story", label: "Story" },
  { href: "/#community", label: "Community" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border border-line bg-[rgb(12_13_16/0.72)] pl-5 pr-2 shadow-[0_10px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-xl">
        <Link href="/" className="flex items-center" aria-label={`${brand.name} home`}>
          <Wordmark className="text-[19px]" />
        </Link>
        <nav aria-label="Primary" className="hidden sm:block">
          <ul className="flex items-center gap-8 text-[14px] font-medium text-muted">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors duration-200 hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/products"
          className="rounded-full bg-ink px-4 py-2 text-[14px] font-bold text-ground transition-[background-color,transform] duration-200 hover:bg-white active:scale-[0.98]"
        >
          View products
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-[1fr_auto] sm:px-8">
        <div>
          <Link href="/" className="flex items-center" aria-label={`${brand.name} home`}>
            <Wordmark className="text-[20px]" />
          </Link>
          <p className="mt-3 max-w-[36ch] text-[14px] leading-relaxed text-faint">
            {brand.tagline} Made by {brand.founder.name}.
          </p>
        </div>
        <ul className="flex gap-8 text-[14px] font-medium text-muted">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:text-ink">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-[13px] text-faint sm:col-span-2">
          © 2026 {brand.name}
        </p>
      </div>
    </footer>
  );
}

export function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group relative inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[15px] font-bold text-ground shadow-[0_0_0_1px_rgb(255_255_255/0.2),0_12px_40px_-10px_rgb(61_123_209/0.55)] transition-[transform,box-shadow,background-color] duration-300 ease-out-expo hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_0_1px_rgb(255_255_255/0.3),0_18px_50px_-10px_rgb(61_123_209/0.75)] active:translate-y-0"
    >
      {children}
      <Arrow className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
    </Link>
  );
}
