import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { checkImportToken } from "@/lib/auth";
import { importStatement, type ImportResult } from "@/lib/import";
import { shortDate } from "@/lib/format";

export const maxDuration = 60;

// Import a statement without the browser, e.g. from an iPhone Shortcut on the share sheet.
//
//   POST /api/import
//   Authorization: $IMPORT_TOKEN (or "Bearer $IMPORT_TOKEN")
//   Body: the file itself (any content type), or multipart form data with one or more file fields.
//   Optional ?name=statement.pdf names a raw upload.
//
// Replies with one plain-text line for a notification, or JSON when the request sends
// `Accept: application/json`.
export async function POST(request: Request) {
  await connection();
  if (!(await checkImportToken(request.headers.get("authorization")))) {
    return new Response("Unauthorized\n", { status: 401 });
  }

  const results: ImportResult[] = [];
  const type = request.headers.get("content-type") ?? "";
  if (type.startsWith("multipart/form-data")) {
    const form = await request.formData();
    for (const value of form.values()) {
      if (value instanceof File && value.size > 0) results.push(await importStatement(value.name || "statement", await value.arrayBuffer()));
    }
  } else {
    const data = await request.arrayBuffer();
    if (data.byteLength) {
      const name = new URL(request.url).searchParams.get("name") || (type.includes("pdf") ? "statement.pdf" : "statement.csv");
      results.push(await importStatement(name, data));
    }
  }

  if (!results.length) return reply(request, 400, "No file received. Share a PDF or CSV statement.", results);
  if (results.some((r) => r.added > 0)) revalidatePath("/", "layout");

  const failed = results.filter((r) => r.error);
  const added = results.reduce((s, r) => s + r.added, 0);
  const parsed = results.reduce((s, r) => s + r.parsed, 0);
  const dates = results.flatMap((r) => (r.from ? [r.from, r.to!] : [])).sort();
  const range = dates.length ? ` (${shortDate(dates[0])} – ${shortDate(dates.at(-1)!)})` : "";

  let message: string;
  if (failed.length === results.length) message = `Couldn’t import: ${failed[0].error}`;
  else if (added) message = `Added ${added} new transaction${added === 1 ? "" : "s"}${range}.`;
  else message = `Nothing new: all ${parsed} transactions${range} were already in.`;
  if (failed.length && failed.length < results.length) message += ` ${failed.length} file${failed.length === 1 ? "" : "s"} failed.`;

  return reply(request, failed.length === results.length ? 422 : 200, message, results);
}

function reply(request: Request, status: number, message: string, files: ImportResult[]) {
  if (request.headers.get("accept")?.includes("application/json")) return Response.json({ message, files }, { status });
  return new Response(`${message}\n`, { status, headers: { "content-type": "text/plain; charset=utf-8" } });
}
