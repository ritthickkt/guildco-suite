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
- Undecided: domain.
- Statement import (decided 2026-12-05): manual upload of CommBank Transaction Summary PDFs or CSV exports, prompted by reminder emails. Kept because it costs nothing and takes about a minute a month.

## End Goal: Automatic Bank Sync

Once Expense Digest has enough users to carry the cost, replace manual uploads with automatic bank sync through Basiq (Australian Consumer Data Right aggregator). Users connect their bank once; transactions arrive daily and the receipt just lands.

- Why not now: Basiq is about AUD 0.50 per connected user per month with a 500 per month minimum (checked 2026-12-05), roughly 6,000 a year for a single user. It pays for itself at around 1,000 users.
- Cheaper personal bridge, if manual upload becomes a chore first: PocketSmith (consumer app with CDR bank feeds and a personal developer key, roughly 10 to 40 a month). Not chosen yet; confirm it supports CommBank feeds before building.
- Becoming an accredited data recipient directly is out of scope (audits, insurance, compliance).
- The import path already normalises everything to one transaction shape (`lib/csv.ts`), so a Basiq feed slots in as another source with the same de-duplication.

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
