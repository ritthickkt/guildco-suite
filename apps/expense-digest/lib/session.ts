import "server-only";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "./auth";

/** Call at the top of every page and server action. The proxy also checks, but this is the real gate. */
export async function requireSession() {
  await connection(); // always per-request: never prerender anything behind the login
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await verifySessionToken(token))) redirect("/login");
}
