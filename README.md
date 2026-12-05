# Guild & Co

A suite of connected apps for individual engineers. Turborepo + npm workspaces.

```
apps/
  web/            Landing site (Next.js 16, Tailwind 4)
  expense-digest/ Expense Digest: monthly spending dashboard + receipt email (own Vercel project)
packages/
  brand/          Brand name, founder, product registry: the single source of truth
```

Apps (`apps/expense-digest`, later `apps/agent-board`) import `@guildco/brand` for the name and product list.

## Commands

```bash
npm install
npm run dev         # all apps
npm run build
npm run typecheck
npm run lint
```

Run a single app: `npx turbo run dev --filter=@guildco/web`.

## Renaming the brand

Edit `name` in `packages/brand/src/index.ts`. The landing page reads everything from there.

## Deploying to Vercel

Each app is its own Vercel project: set **Root Directory** to `apps/web` or `apps/expense-digest`. Vercel detects Turborepo and installs from the monorepo root.
