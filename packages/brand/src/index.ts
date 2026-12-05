/**
 * Single source of truth for the suite's identity and product registry.
 * Every app in apps/* imports from here, so renaming the brand is a one-line change.
 */

export const brand = {
  /** Chosen 2026-12-03: independent makers who share standards, one approved channel, credited work. */
  name: "Guild & Co",
  tagline: "Tools for the engineer who works alone.",
  /** Public site URL, once the domain is decided. Apps link "Powered by guild&" here. */
  site: undefined as string | undefined,
  founder: {
    name: "Ritthick Thiaga",
    role: "Software engineer",
  },
} as const;

export type ProductStatus = "in-use" | "in-design" | "planned";

export type Product = {
  slug: string;
  name: string;
  /** One line: what it does for you. */
  summary: string;
  status: ProductStatus;
  /** Which shared context this product reads and writes. */
  context: readonly ("money" | "work" | "agents")[];
  /** The product's own landing page, once it exists. */
  href?: string;
  /** Public GitHub repository URL, once the repo is public. */
  repo?: string;
  /** How it works today, step by step. Facts only. */
  today: readonly string[];
  /** What's coming. `next` is actively being built; `planned` is committed but later. */
  roadmap: readonly { title: string; detail: string; stage: "next" | "planned" }[];
};

export const products: readonly Product[] = [
  {
    slug: "expense-digest",
    name: "Expense Digest",
    summary:
      "Drop in your bank export. On the 1st, a receipt of last month lands in your inbox, with notes on where the money went.",
    status: "in-use",
    context: ["money"],
    repo: "https://github.com/ritthickkt/guildco-suite/tree/main/apps/expense-digest",
    today: [
      "Download last month’s statement: a CommBank transaction summary PDF, or a CSV export from most Australian banks.",
      "Drop the file in. Overlapping exports are de-duplicated automatically.",
      "Get the breakdown: spend by category, trends, top merchants and budgets.",
      "On the 1st, a receipt-style email arrives with short notes from Claude on what changed.",
    ],
    roadmap: [
      {
        title: "Automatic bank sync",
        detail:
          "The end goal: connect your bank once through Australia’s open banking and transactions flow in on their own, so the digest just arrives. It switches on once enough people use Expense Digest to cover the cost of the bank connection.",
        stage: "planned",
      },
    ],
  },
  {
    slug: "agent-board",
    name: "Agent Board",
    summary:
      "An issue board where your AI agents are teammates: they claim tickets, share one context, and hand work back for review.",
    status: "in-design",
    context: ["work", "agents"],
    repo: undefined,
    today: [
      "In design. The concept and core model are being worked out; nothing is usable yet.",
    ],
    roadmap: [
      {
        title: "Tickets with full context",
        detail:
          "Every ticket carries its spec, decisions, links and logs, so any agent that picks it up starts where you would.",
        stage: "planned",
      },
      {
        title: "Agents that claim and hand off",
        detail:
          "Agents claim tickets so no two work the same one, then hand work back to you for review.",
        stage: "planned",
      },
      {
        title: "Open to any agent",
        detail: "An MCP server so Claude Code or your own agents can work the board directly.",
        stage: "planned",
      },
    ],
  },
] as const;

export const statusLabel: Record<ProductStatus, string> = {
  "in-use": "In use",
  "in-design": "In design",
  planned: "Planned",
};
