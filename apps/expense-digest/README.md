# Expense Digest

Part of the Guild & Co suite (`apps/expense-digest`). Same design language as the suite, its own app.

A private spending dashboard built from your CommBank CSV exports. It emails you a receipt-style summary
of each month.

- **Overview**: spend vs budget, category breakdown, 12-month trend, top merchants, biggest purchases
- **Transactions**: search and filter; change a category once and that merchant is remembered
- **Budgets**: monthly limit per category
- **Receipt**: preview the email, have Claude write the "cashier's notes", send on demand
- **Upload**: drag in NetBank CSVs; overlapping exports are de-duplicated

Every page is behind a single password.

## How the monthly email works

A Vercel Cron job runs daily at ~8–9am Sydney time (`vercel.json`):

1. If last month's receipt was already sent → nothing happens.
2. If last month's statement has been uploaded (a transaction from its final days or later exists) →
   it writes fresh notes with Claude and emails the receipt.
3. Otherwise, on the 1st, 4th and 7th → it emails a reminder to upload.

So the routine is: early each month, export last month from NetBank, upload it, and the receipt
arrives the next morning. Use **Receipt → Send now** to get it immediately.

## Run locally

Requires Postgres (`brew services start postgresql@17`).

```bash
createdb expense_digest
cp .env.example .env.local   # fill in APP_PASSWORD, AUTH_SECRET (openssl rand -hex 32), etc.
npm install            # from the suite root
npx turbo run dev --filter=@guildco/expense-digest   # http://localhost:3001
```

Tables are created automatically on first request.

## Deploy to Vercel

1. Push the suite to GitHub and import it in Vercel as a new project with **Root Directory** `apps/expense-digest`.
2. **Storage → Marketplace → Neon (Postgres)** → connect it to the project. This sets `DATABASE_URL`.
3. Add the remaining variables from `.env.example` in Project → Settings → Environment Variables:
   `APP_PASSWORD`, `AUTH_SECRET`, `CRON_SECRET`, `RESEND_API_KEY`, `REPORT_TO`, `REPORT_FROM`,
   `ANTHROPIC_API_KEY`, `APP_URL`.
4. Deploy. The cron job registers automatically from `vercel.json`.

Use a long, unique `APP_PASSWORD`: this page holds your bank transactions.

## Customising

- Built-in category rules and transfer detection: `lib/categorise.ts` (rules you set in the UI take priority)
- CSV formats: `lib/csv.ts` (CommBank, NAB, Westpac, ANZ and most header-based exports)
- Receipt email design: `lib/receipt.ts` · AI notes prompt: `lib/insights.ts`

## Import from your phone

`POST /api/import` takes a statement without the browser, authorised by `IMPORT_TOKEN`:

```sh
curl -X POST https://expense-digest.vercel.app/api/import \
  -H "Authorization: Bearer $IMPORT_TOKEN" --data-binary @TransactionSummary.pdf
```

It replies with one line ("Added 148 new transactions (2 Nov – 1 Dec).") or JSON with `Accept: application/json`.
An iPhone Shortcut on the share sheet does the same: in the CommBank app, share the transaction summary
to "Send to Expense Digest" (Get Contents of URL → POST, `Authorization` header, body = Shortcut Input as File).
