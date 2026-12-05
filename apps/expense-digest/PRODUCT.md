# Product

<!-- impeccable:product-schema 1 -->

App-specific record. Suite-wide truth (brand, founder, values, visual bar) lives in the root `PRODUCT.md` and applies here too.

## Platform

web

## Users

The founder, alone (confirmed 2026-12-04). A private, single-password app holding his own bank transactions. Other people would run their own copy later; there are no accounts or multi-user plans yet.

## Product Purpose

Turn a monthly bank CSV export into an understanding of where the money went, and deliver it as a receipt-style email early each month so the habit costs nothing. Success: the email arrives, it is read, and the dashboard answers follow-up questions in seconds.

## Positioning

The digest arrives as a receipt: last month, itemised by category, with short "cashier's notes" written by Claude. It is the first Guild & Co app, and it should feel like a product of its own, not a page of the Guild & Co site.

## Operating Context

- Early each month: export last month from CommBank NetBank, drag the CSV into Upload. Overlapping exports are de-duplicated.
- A daily Vercel Cron job sends last month's receipt once the statement is in, or a reminder on the 1st, 4th and 7th.
- Pages: Overview (spend vs budget, categories, 12-month trend, top merchants, biggest purchases), Transactions (search, filter, recategorise; merchant rules are remembered), Budgets (monthly limit per category), Receipt (email preview, regenerate notes, send now), Upload.
- Used on a laptop at a desk, occasionally on a phone to check a number.

## Capabilities and Constraints

- Next.js 16 App Router, Postgres (Neon on Vercel), Resend for email, Anthropic API for notes. Lives at `apps/expense-digest` in the suite monorepo and deploys as its own Vercel project.
- CSV formats: CommBank, NAB, Westpac, ANZ and most header-based exports.
- Email HTML (`lib/receipt.ts`) must render in mail clients: inline styles, no web fonts guaranteed.
- Undecided: domain, automatic bank sync (on the suite roadmap as "next").

## Brand Commitments

- Name: Expense Digest. Its own wordmark and app icon; uses the Guild & Co design language (confirmed 2026-12-04).
- Dark only (confirmed 2026-12-04). The paper receipt stays light: it is the app's signature material.
- A subtle "Powered by guild&" credit, linking to the Guild & Co site. Never the dominant brand on any screen.
- Frame Guild & Co as an open community, not a company.

## Evidence on Hand

- Runs on the founder's own bank exports. No other users, metrics or testimonials. Never fabricate them.

## Product Principles

1. The number first: every screen answers a money question before it decorates.
2. Zero-effort ritual: one upload a month, everything else arrives.
3. Your data is yours: private, exportable, deletable.
4. The receipt is the product: the email and its preview get the most care.
