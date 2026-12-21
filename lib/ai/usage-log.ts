import "server-only";

import type { LanguageModelUsage } from "ai";

/**
 * One line per request to the model, with what it really took: Vercel's logs
 * (filter « [ai-usage] ») give the cost of PO and of each extraction, which
 * the daily quota (a count of requests) never did. No text, no name: only
 * numbers and the kind of request.
 *
 * `cacheRead` and `cacheWrite` tell if the prompt cache works: a high
 * `cacheRead` against `input` is the aim; a high `cacheWrite` at each
 * message means the cache expired between them.
 */
export function logAiUsage(entry: {
  kind: string;
  provider: string;
  model: string;
  usage: LanguageModelUsage | undefined;
  steps?: number;
  durationMs?: number;
}) {
  const { usage } = entry;
  console.info(
    "[ai-usage]",
    JSON.stringify({
      kind: entry.kind,
      provider: entry.provider,
      model: entry.model,
      steps: entry.steps,
      input: usage?.inputTokens,
      cacheRead: usage?.inputTokenDetails.cacheReadTokens,
      cacheWrite: usage?.inputTokenDetails.cacheWriteTokens,
      output: usage?.outputTokens,
      ms: entry.durationMs,
    }),
  );
}
