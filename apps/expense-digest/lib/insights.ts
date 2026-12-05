import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { Report } from "./report";

const SYSTEM = `You write the "notes" section at the bottom of a personal monthly spending receipt for someone in Australia (amounts in AUD).
Write 3-5 short bullet points, each one sentence, plain text, starting with "- ".
Cover: the overall picture vs last month and vs the average; the categories that moved most; any budget overruns; one concrete, specific suggestion.
Use the actual numbers. Be direct and friendly, not preachy. Don't restate every category, as the receipt already itemises them.
If hasPrevious is false, don't compare with last month; if historyMonths is 0, don't mention averages. Ignore the trend array except for context.
No heading, no preamble, no sign-off.`;

/** Returns bullet points, or null if there's no API key or the call fails. */
export async function generateInsights(report: Report): Promise<string[] | null> {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  try {
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(report) }],
    });
    if (response.stop_reason === "refusal") return null;
    const bullets = response.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("\n")
      .split("\n")
      .map((l) => l.replace(/^\s*[-•*]\s*/, "").trim())
      .filter(Boolean);
    return bullets.length ? bullets : null;
  } catch (err) {
    console.error("Insight generation failed:", err);
    return null;
  }
}
