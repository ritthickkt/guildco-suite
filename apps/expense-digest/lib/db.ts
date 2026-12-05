import "server-only";
import postgres from "postgres";
import type { Transaction } from "./csv";
import type { SplitPart } from "./categorise";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

// One small pool per server instance. `prepare: false` keeps it compatible with poolers (Neon/PgBouncer).
const globalForDb = globalThis as unknown as { sql?: postgres.Sql };
export const sql =
  globalForDb.sql ??
  postgres(url, { max: 5, prepare: false, ssl: /localhost|127\.0\.0\.1|\/tmp/.test(url) ? false : "require" });
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;

let schemaReady: Promise<unknown> | undefined;

/** Creates the tables on first use, so there's no separate migration step. */
export function ensureSchema() {
  schemaReady ??= sql.begin(async (tx) => {
    await tx`
      create table if not exists transactions (
        id          bigserial primary key,
        date        date not null,
        description text not null,
        merchant    text,
        amount      numeric(12, 2) not null,
        source      text not null,
        dedupe_key  text not null unique,
        created_at  timestamptz not null default now()
      )`;
    await tx`create index if not exists transactions_date_idx on transactions (date)`;
    await tx`
      create table if not exists merchant_rules (
        merchant_key text primary key,
        category     text not null,
        updated_at   timestamptz not null default now()
      )`;
    await tx`
      create table if not exists budgets (
        category text primary key,
        amount   numeric(12, 2) not null check (amount >= 0)
      )`;
    await tx`
      create table if not exists insights (
        month      text primary key,
        bullets    jsonb not null,
        created_at timestamptz not null default now()
      )`;
    await tx`
      create table if not exists sends (
        month   text not null,
        kind    text not null, -- 'receipt' | 'reminder'
        sent_at timestamptz not null default now()
      )`;
    await tx`
      create table if not exists splits (
        transaction_id bigint not null references transactions (id) on delete cascade,
        position       int not null,
        category       text not null,
        amount         numeric(12, 2) not null,
        primary key (transaction_id, position)
      )`;
    // Starter budgets, only on a fresh database
    await tx`
      insert into budgets (category, amount)
      select * from (values ('Groceries', 600), ('Eating out', 300), ('Transport', 250),
                            ('Subscriptions', 80), ('Shopping', 300), ('Entertainment', 100)) v
      where not exists (select 1 from budgets)`;
  });
  return schemaReady;
}

export type StoredTransaction = Transaction & { id: number };

export async function getTransactions(from: string, to: string): Promise<StoredTransaction[]> {
  await ensureSchema();
  const rows = await sql<{ id: string; date: string; description: string; merchant: string | null; amount: number; source: string }[]>`
    select id, to_char(date, 'YYYY-MM-DD') as date, description, merchant, amount::float8 as amount, source
    from transactions where date between ${from} and ${to}
    order by date desc, id desc`;
  return rows.map((r) => ({ ...r, id: Number(r.id), merchant: r.merchant ?? undefined }));
}

/** Months that have any transactions, newest first. */
export async function getMonthsWithData(): Promise<string[]> {
  await ensureSchema();
  const rows = await sql<{ m: string }[]>`select distinct to_char(date, 'YYYY-MM') as m from transactions order by m desc`;
  return rows.map((r) => r.m);
}

/** Inserts new rows, skipping ones already stored. Returns how many were new. */
export async function insertTransactions(rows: (Transaction & { dedupeKey: string })[]): Promise<number> {
  await ensureSchema();
  if (!rows.length) return 0;
  let inserted = 0;
  for (let i = 0; i < rows.length; i += 500) {
    const chunk = rows.slice(i, i + 500).map((r) => ({
      date: r.date,
      description: r.description,
      merchant: r.merchant ?? null,
      amount: r.amount,
      source: r.source,
      dedupe_key: r.dedupeKey,
    }));
    const result = await sql`
      insert into transactions ${sql(chunk, "date", "description", "merchant", "amount", "source", "dedupe_key")}
      on conflict (dedupe_key) do nothing returning id`;
    inserted += result.length;
  }
  return inserted;
}

/** Split parts for the given transactions, keyed by transaction id, in order. */
export async function getSplits(ids: number[]): Promise<Map<number, SplitPart[]>> {
  await ensureSchema();
  const out = new Map<number, SplitPart[]>();
  if (!ids.length) return out;
  const rows = await sql<{ transaction_id: string; category: string; amount: number }[]>`
    select transaction_id, category, amount::float8 as amount from splits
    where transaction_id = any(${ids}::bigint[]) order by transaction_id, position`;
  for (const r of rows) {
    const id = Number(r.transaction_id);
    if (!out.has(id)) out.set(id, []);
    out.get(id)!.push({ category: r.category, amount: r.amount });
  }
  return out;
}

export async function getTransaction(id: number): Promise<StoredTransaction | null> {
  await ensureSchema();
  const [r] = await sql<{ id: string; date: string; description: string; merchant: string | null; amount: number; source: string }[]>`
    select id, to_char(date, 'YYYY-MM-DD') as date, description, merchant, amount::float8 as amount, source
    from transactions where id = ${id}`;
  return r ? { ...r, id: Number(r.id), merchant: r.merchant ?? undefined } : null;
}

/** Replaces a transaction's split. An empty list removes it. */
export async function saveSplit(id: number, parts: SplitPart[]) {
  await ensureSchema();
  await sql.begin(async (tx) => {
    await tx`delete from splits where transaction_id = ${id}`;
    if (parts.length) {
      const rows = parts.map((p, position) => ({ transaction_id: id, position, category: p.category, amount: p.amount }));
      await tx`insert into splits ${tx(rows, "transaction_id", "position", "category", "amount")}`;
    }
  });
}

export async function getRules(): Promise<Map<string, string>> {
  await ensureSchema();
  const rows = await sql<{ merchant_key: string; category: string }[]>`select merchant_key, category from merchant_rules`;
  return new Map(rows.map((r) => [r.merchant_key, r.category]));
}

export async function setRule(merchantKey: string, category: string) {
  await ensureSchema();
  await sql`
    insert into merchant_rules (merchant_key, category) values (${merchantKey}, ${category})
    on conflict (merchant_key) do update set category = excluded.category, updated_at = now()`;
}

export async function deleteRule(merchantKey: string) {
  await ensureSchema();
  await sql`delete from merchant_rules where merchant_key = ${merchantKey}`;
}

export async function getBudgets(): Promise<Record<string, number>> {
  await ensureSchema();
  const rows = await sql<{ category: string; amount: number }[]>`select category, amount::float8 as amount from budgets`;
  return Object.fromEntries(rows.map((r) => [r.category, r.amount]));
}

export async function saveBudgets(budgets: Record<string, number>) {
  await ensureSchema();
  const rows = Object.entries(budgets).map(([category, amount]) => ({ category, amount }));
  await sql.begin(async (tx) => {
    await tx`delete from budgets`;
    if (rows.length) await tx`insert into budgets ${tx(rows, "category", "amount")}`;
  });
}

export async function getInsights(monthKey: string): Promise<{ bullets: string[]; createdAt: Date } | null> {
  await ensureSchema();
  const [row] = await sql<{ bullets: string[]; created_at: Date }[]>`select bullets, created_at from insights where month = ${monthKey}`;
  return row ? { bullets: row.bullets, createdAt: row.created_at } : null;
}

export async function saveInsights(monthKey: string, bullets: string[]) {
  await ensureSchema();
  await sql`
    insert into insights (month, bullets) values (${monthKey}, ${sql.json(bullets)})
    on conflict (month) do update set bullets = excluded.bullets, created_at = now()`;
}

export async function recordSend(monthKey: string, kind: "receipt" | "reminder") {
  await ensureSchema();
  await sql`insert into sends (month, kind) values (${monthKey}, ${kind})`;
}

export async function lastSend(monthKey: string, kind: "receipt" | "reminder"): Promise<Date | null> {
  await ensureSchema();
  const [row] = await sql<{ sent_at: Date }[]>`
    select sent_at from sends where month = ${monthKey} and kind = ${kind} order by sent_at desc limit 1`;
  return row?.sent_at ?? null;
}

/** Latest transaction date stored, as YYYY-MM-DD. */
export async function latestTransactionDate(): Promise<string | null> {
  await ensureSchema();
  const [row] = await sql<{ d: string | null }[]>`select to_char(max(date), 'YYYY-MM-DD') as d from transactions`;
  return row?.d ?? null;
}
