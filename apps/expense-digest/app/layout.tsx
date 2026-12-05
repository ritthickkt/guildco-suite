import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Satoshi by Indian Type Foundry, self-hosted under the ITF Free Font License (shared with apps/web).
const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Expense Digest", template: "%s · Expense Digest" },
  description: "Monthly spending dashboard and receipt",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-AU" className={satoshi.variable}>
      <body className="min-h-dvh bg-ground text-ink">{children}</body>
    </html>
  );
}
