// Single-user password auth with a signed session cookie. Web Crypto only, so it runs in the proxy too.
export const SESSION_COOKIE = "ed_session";
export const SESSION_DAYS = 30;

const enc = new TextEncoder();

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ chars, e.g. `openssl rand -hex 32`)");
  return s;
}

async function hmac(value: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(value));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(input: string): Promise<boolean> {
  const expected = process.env.APP_PASSWORD;
  if (!expected) throw new Error("APP_PASSWORD is not set");
  // Compare HMACs so the comparison is constant-time regardless of input length
  return safeEqual(await hmac(`pw:${input}`), await hmac(`pw:${expected}`));
}

/**
 * For the import API: a long random IMPORT_TOKEN in the Authorization header, either as
 * `Bearer <token>` or the bare token (some clients, like Shortcuts on macOS, make the space awkward).
 */
export async function checkImportToken(header: string | null): Promise<boolean> {
  const expected = process.env.IMPORT_TOKEN;
  const given = header?.trim().replace(/^Bearer\s+/i, "");
  if (!expected || expected.length < 32 || !given) return false;
  return safeEqual(await hmac(`import:${given}`), await hmac(`import:${expected}`));
}

export async function createSessionToken(): Promise<string> {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  return `${exp}.${await hmac(`session:${exp}`)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(`session:${exp}`));
}
