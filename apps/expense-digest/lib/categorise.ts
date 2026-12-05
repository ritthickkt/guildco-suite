import type { Transaction } from "./csv";

/** Category for money that isn't spending: transfers between your own accounts, card repayments. */
export const IGNORE = "Not spending";

/** Money you earn. Always counts as income, never as spending. */
export const INCOME = "Income";

// Money in that looks like pay or returns. Only applied to positive amounts.
const INCOME_PATTERN = /salary|payroll|\bwages?\b|\bpay ?run\b|centrelink|tax refund|dividend|distribution|interest (paid|credit)|credit interest/i;

// Built-in guesses. Anything you re-categorise in the dashboard is saved as a merchant rule and wins.
const NOT_SPENDING = [
  /transfer (to|from) xx\d{4}/i, // CommBank: between your own CommBank accounts
  /transfer.*\bsavings\b|\bsavings\b.*transfer/i,
  /internal transfer|own account/i,
  /payment received|thank you|credit card payment|cc payment/i,
];

const RULES: [category: string, pattern: RegExp][] = [
  ["Housing", /\brent\b|mortgage|home ?loan|loan repayment|strata|real estate|realestate/i],
  ["Subscriptions", /netflix|spotify|\bstan\b|disney|binge|kayo|youtube premium|apple\.com\/bill|icloud|google one|chatgpt|openai|anthropic|claude\.ai|adobe|microsoft 365|amazon prime/i],
  ["Groceries", /supermarket|grocer|woolworths|coles|aldi|\biga\b|harris farm|costco/i],
  ["Eating out", /cafe|coffee|soul origin|starbucks|gloria jean|boost juice|oporto|nando|zambrero|chatime|sumo salad|pie face|restaurant|takeaway|uber \*?eats|doordash|menulog|mcdonald|kfc|hungry jack|domino|guzman|grill'd|subway|sushi/i],
  ["Alcohol", /liquor|bottle ?shop|dan murphy|\bbws\b|first choice/i],
  ["Transport", /fuel|petrol|ampol|\bbp\b|shell|7-eleven|caltex|uber(?! \*?eats)|didi|\bola\b|taxi|opal|transport for nsw|myki|go card|parking|secure ?park|wilson|toll|linkt|e-?toll|car wash/i],
  ["Utilities & bills", /electricity|origin energy|\bagl\b|energyaustralia|red energy|telstra|optus|vodafone|aussie broadband|\btpg\b|belong|sydney water|council rates/i],
  ["Health", /pharmac|chemist|priceline|medical|dental|physio|hospital|pathology|optometr|medicare|bupa|medibank|\bhcf\b|\bnib\b/i],
  ["Fitness", /\bgym\b|fitness|f45|anytime fitness|fitness first|plus fitness/i],
  ["Shopping", /kmart|target|big w|myer|david jones|amazon|ebay|jb hi-?fi|harvey norman|officeworks|bunnings|ikea|uniqlo|cotton on|rebel|apple store/i],
  ["Entertainment", /cinema|hoyts|event cinemas|ticketek|ticketmaster|steam|playstation|xbox|nintendo/i],
  ["Travel", /qantas|virgin australia|jetstar|hotel|airbnb|booking\.com|expedia/i],
  ["Insurance", /insurance|\bnrma\b|\baami\b|allianz|youi|budget direct/i],
  ["Education", /university|unsw|school|tafe|udemy|coursera/i],
  ["Cash", /\batm\b|cash withdrawal|cash out/i],
  ["Fees & charges", /\bfee\b|\bfees\b|interest charged|international transaction/i],
  ["Payments to people", /\btransfer to\b|osko|payid|pay anyone/i],
];

/** Every category a transaction can be put in, in display order. */
export const CATEGORIES = [...RULES.map(([c]) => c), INCOME, "Other", IGNORE];

/** Categories you can budget for: everything that can be spending. */
export const SPENDING_CATEGORIES = CATEGORIES.filter((c) => c !== INCOME && c !== IGNORE);

// Positive amounts in these categories are income, not refunds. Housing is deliberately absent:
// money in there is a housemate paying their share of rent, so it nets off what you paid.
const NOT_REFUNDABLE = new Set(["Other", "Cash", "Payments to people", IGNORE]);

const text = (t: Transaction) => [t.merchant, t.description].filter(Boolean).join(" | ");

export function autoCategory(t: Transaction): string {
  const haystack = text(t);
  if (NOT_SPENDING.some((p) => p.test(haystack))) return IGNORE;
  if (t.amount > 0 && INCOME_PATTERN.test(haystack)) return INCOME;
  for (const [category, pattern] of RULES) if (pattern.test(haystack)) return category;
  return "Other";
}

/** Readable merchant name, e.g. "WOOLWORTHS 1234 SYDNEY NS AUS Card xx1234 Value Date: …" -> "Woolworths". */
export function merchantName(t: Pick<Transaction, "merchant" | "description">): string {
  if (t.merchant) return t.merchant;
  const cleaned = t.description
    .replace(/^(visa|eftpos|mastercard)? ?(purchase|debit|pos)\s*/i, "")
    .replace(/^(sq|sp|zlr|lsp|paypal|google|apple pay)\s*\*\s*/i, "") // payment-processor prefixes
    .replace(/^transfer (to|from)\s+(other bank\s+)?/i, "")
    .replace(/^direct (credit|debit)\s+\d+\s+/i, "") // "Direct Credit 012345 ACME PTY LTD" -> "ACME PTY LTD"
    .replace(/\s*\*\s*/g, " ")
    .replace(/\s+\S+\.(com|net|io)(\.au)?\b.*$/i, "") // trailing "help.uber.com"
    .replace(/\.(com|net|io)(\.au)?\b/i, "") // "NETFLIX.COM" -> "NETFLIX"
    .replace(/\s+(netbank|commbank app)\b.*$/i, "")
    .replace(/\s+(card|value date|ref|receipt)\b.*$/i, "") // CommBank card / value date suffix
    .replace(/\s+\d{2}\/\d{2}(\/\d{2,4})?.*$/, "")
    .replace(/(?<=\S)\s+(#?[a-z]?\d{3,}|ns|nsw|vic|qld|wa|sa|tas|act|nt)\b.*$/i, "") // store number / state onwards
    .replace(/(\s+(au|aus|australia))+$/i, "")
    .replace(/\s+(sydney|melbourne|brisbane|perth|adelaide|hobart|canberra|darwin)\b.*$/i, "")
    .replace(/\s{2,}.*$/, "")
    .trim();
  if (!cleaned) return t.description;
  // Own-account transfers ("xx5678 CommBank app") read better as the account
  if (/^xx\d{4}$/i.test(cleaned)) return `Account ${cleaned.toLowerCase()}`;
  // Title-case shouty bank text, but keep vowel-less abbreviations (JB, BWS, KFC, LTD) in caps
  return cleaned.replace(/[A-Za-z][A-Za-z']*/g, (w) =>
    w.length <= 3 && !/[aeiou]/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase(),
  );
}

/** Key merchant rules are stored under. */
export const merchantKey = (t: Pick<Transaction, "merchant" | "description">) => merchantName(t).toLowerCase();

export type Kind = "spend" | "refund" | "income" | "ignored";

export interface Categorised<T extends Transaction = Transaction> {
  txn: T; // for a split part, a copy carrying only that part's amount
  category: string;
  kind: Kind;
  merchant: string;
  ruled: boolean; // category came from a rule you set
  split?: { index: number; of: number; total: number }; // set when this is one part of a split transaction
}

export const kindFor = (category: string, amount: number): Kind =>
  category === IGNORE ? "ignored"
  : category === INCOME ? "income"
  : amount < 0 ? "spend"
  : NOT_REFUNDABLE.has(category) ? "income"
  : "refund";

/** Applies your merchant rules first, then the built-in guesses. */
export function categoriser(rules: Map<string, string>) {
  return <T extends Transaction>(t: T): Categorised<T> => {
    const merchant = merchantName(t);
    const ruleCategory = rules.get(merchant.toLowerCase());
    const category = ruleCategory ?? autoCategory(t);
    return { txn: t, category, kind: kindFor(category, t.amount), merchant, ruled: ruleCategory !== undefined };
  };
}

export interface SplitPart {
  category: string;
  amount: number; // same sign as the transaction
}

/** Replaces a transaction with one row per split part; parts carry their own category. */
export function applySplit<T extends Transaction>(row: Categorised<T>, parts: SplitPart[] | undefined): Categorised<T>[] {
  if (!parts?.length) return [row];
  return parts.map((p, index) => ({
    ...row,
    txn: { ...row.txn, amount: p.amount },
    category: p.category,
    kind: kindFor(p.category, p.amount),
    split: { index, of: parts.length, total: row.txn.amount },
  }));
}
