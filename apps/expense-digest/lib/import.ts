import "server-only";
import { parseStatement, withDedupeKeys } from "./csv";
import { parsePdfStatement } from "./pdf";
import { insertTransactions } from "./db";

export interface ImportResult {
  name: string;
  parsed: number;
  added: number;
  from?: string;
  to?: string;
  error?: string;
}

const looksLikePdf = (bytes: Uint8Array) => bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46; // %PDF

/** Parses one statement file (CommBank PDF or bank CSV) and stores new transactions. Never throws. */
export async function importStatement(name: string, data: ArrayBuffer): Promise<ImportResult> {
  try {
    const bytes = new Uint8Array(data);
    const txns = looksLikePdf(bytes) || name.toLowerCase().endsWith(".pdf")
      ? await parsePdfStatement(data, name)
      : parseStatement(new TextDecoder().decode(bytes), name);
    const added = await insertTransactions(withDedupeKeys(txns));
    const dates = txns.map((t) => t.date).sort();
    return { name, parsed: txns.length, added, from: dates[0], to: dates.at(-1) };
  } catch (err) {
    return { name, parsed: 0, added: 0, error: err instanceof Error ? err.message : String(err) };
  }
}
