import Link from "next/link";
import { Nav } from "@/components/nav";
import { MotionProvider } from "@/components/motion";
import { Mark, PoweredBy } from "@/components/ui";
import { logout } from "../actions";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <MotionProvider>
    <div className="relative isolate flex min-h-dvh flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(50%_70%_at_50%_0%,rgb(61_123_209/0.10),transparent)]"
      />
      <header className="sticky top-0 z-30 border-b border-line bg-[rgb(6_7_8/0.78)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg">
            <Mark className="h-7 w-7" />
            <span className="text-[16px] font-bold tracking-[-0.025em] whitespace-nowrap">Expense Digest</span>
          </Link>
          <div className="order-last -mx-1 w-full sm:order-none sm:mx-0 sm:w-auto">
            <Nav />
          </div>
          <form action={logout} className="ml-auto">
            <button className="rounded-full px-3 py-1.5 text-[13.5px] font-medium text-ink-2 transition-colors hover:bg-white/[0.05] hover:text-ink">
              Log out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12">{children}</main>
      <footer className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pb-8 pt-4 sm:px-8">
        <span className="text-[12.5px] text-ink-3">Private. Your data stays in your database.</span>
        <PoweredBy />
      </footer>
    </div>
    </MotionProvider>
  );
}
