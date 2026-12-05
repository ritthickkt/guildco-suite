import type { Metadata } from "next";
import localFont from "next/font/local";
import { brand } from "@guildco/brand";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScroll } from "@/components/smooth-scroll";

// Satoshi by Indian Type Foundry, self-hosted under the ITF Free Font License.
const satoshi = localFont({
  src: "./fonts/Satoshi-Variable.woff2",
  variable: "--font-satoshi",
  weight: "300 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brand.name}: ${brand.tagline}`,
  description:
    `${brand.name} is a suite of connected apps for individual engineers, built by one engineer, in the open.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={satoshi.variable}>
      <body className="min-h-dvh bg-ground text-ink">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
