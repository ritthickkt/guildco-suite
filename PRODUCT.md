# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Turborepo monorepo (npm workspaces). `apps/web` is the Next.js (App Router) + Tailwind landing site; future apps (expense analyser, agent dev board) join as `apps/*` sharing `packages/*`. Deployed on Vercel.

## Users

Individual software engineers and productivity enthusiasts who work alone or own their own workflow, people who care about minimalism and efficiency. The founder is the first user: every app is built for his own use first.

Secondary audience: open-source contributors who want to build apps for the suite.

## Product Purpose

A suite of connected apps and systems for individual engineers. It is "Atlassian for one person": tools without the admin, seat and workflow overhead that team software assumes.

Success is a sustainable, independent indie company: profitable and small, making tools people pay for and love.

## Positioning

- Built for one person first, not cut down from enterprise software.
- Apps share context: money, work and AI agents live in one system rather than separate SaaS silos.
- Agents are first-class teammates, not plugins.
- Users own their data.
- A community suite: approved contributors can have their apps featured, with credit on a contributors profile.

## Operating Context

The landing site introduces the founder, what he builds, why, and the end goal, and invites people into the community and contributor programme.

## Capabilities and Constraints

Apps:
1. **Expense Digest**: monthly receipt-style email that analyses your spending. A working v1 lives at `apps/expense-digest` (CommBank CSV import, Claude-written notes, Vercel Cron, Resend). Moved into the monorepo 2026-12-04; it uses the suite design language with its own name and icon, dark only, and a subtle "Powered by guild&" credit. End goal: automatic bank sync through Basiq once the user base covers its cost (decided 2026-12-05); until then, manual PDF/CSV upload. App-specific record: `apps/expense-digest/PRODUCT.md`.
2. **Agent dev board**: Jira-like board where multiple AI agents and humans work tickets with shared context. Early concept only.

Contributor programme: open-source contributors submit through an approved channel; accepted apps get featured with a creator profile. The mechanism isn't built yet; describe it as intent, not as a live system.

Brand name: Guild & Co (chosen 2026-12-03, replacing the codename Onefold). It reflects the contributor model: independent makers, shared standards, approved and credited work. Undecided: pricing, domain.

## Brand Commitments

Founder: Ritthick Thiaga, described as a software engineer. Do not name his university or employer on public pages.

Values: minimalism, productivity, efficiency, ownership.

Visual bar (user, 2026-12-03): must feel premium, at the craft level of Linear and Vercel. Two earlier directions were rejected: a quiet minimal page ("plain, no design") and a man-page/terminal world ("doesn't feel premium"). The typeface is pinned to Satoshi (Fontshare, ITF FFL, self-hosted). The accent is Pantone Classic Blue (19-4052, #0F4C81), lifted to lighter tints for light and glow on black (user, 2026-12-03). The logo is the lowercase wordmark "guild&" (Satoshi 800, ampersand in the light Classic Blue tint), chosen 2026-12-04; it drops "Co". The favicon is a lowercase "g" on a Classic Blue tile. The ampersand seal stays as the hero illustration. The landing hero introduces Onefold and ends in a View products CTA; products live on /products and later on their own landing pages.

## Evidence on Hand

- Expense Digest v1 exists and runs on the founder's own bank exports.
- No users, testimonials, metrics, customers or press yet. Never fabricate them.

## Product Principles

1. Single-player value first: every app must be useful to one person on day one.
2. Shared context over silos: apps get more useful together.
3. Minimal by default: no feature without a reason; low setup.
4. Your data is yours: exportable, deletable, private.
5. Built in the open, with the community.
