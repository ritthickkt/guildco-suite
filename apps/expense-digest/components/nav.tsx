"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/transactions", label: "Transactions" },
  { href: "/budgets", label: "Budgets" },
  { href: "/receipt", label: "Receipt" },
  { href: "/upload", label: "Upload" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary" className="isolate flex gap-0.5 overflow-x-auto px-1 sm:px-0">
      {LINKS.map((l) => {
        const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`relative rounded-full px-3.5 py-1.5 text-[14px] whitespace-nowrap transition-colors duration-200 ${
              active ? "font-bold text-ink" : "font-medium text-ink-2 hover:text-ink"
            }`}
          >
            {active && (
              <motion.span
                layoutId="nav-pill"
                aria-hidden
                className="absolute inset-0 -z-10 rounded-full bg-white/[0.08]"
                transition={{ type: "spring", stiffness: 520, damping: 42, mass: 0.8 }}
              />
            )}
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
