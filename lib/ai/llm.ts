import "server-only";

import {
  createAnthropic,
  type AnthropicLanguageModelOptions,
} from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createMistral } from "@ai-sdk/mistral";
import {
  APICallError,
  generateText,
  NoObjectGeneratedError,
  Output,
  type LanguageModel,
  type LanguageModelUsage,
  type SystemModelMessage,
  type UserContent,
} from "ai";
import type { z } from "zod";

import { repairedOutput } from "@/lib/ai/output-repair";
import { DEFAULT_LLM_MODEL, type LlmProvider } from "@/lib/ai/providers";
import { takeAiRequest } from "@/lib/ai/quota";
import { logAiUsage } from "@/lib/ai/usage-log";
import { getServerEnv, type ServerEnv } from "@/lib/env";

/**
 * Single entry point for every LLM call. The provider comes from LLM_PROVIDER
 * (default: "mistral"); the Vercel AI SDK is the only layer between the app and it.
 * Every call takes one request from the member's daily quota first
 * (lib/ai/quota.ts): extractions here, PO messages in its route. Only a
 * cron, which has no member, reads without it (`extractForCron`).
 */

function resolveModel(env: ServerEnv): {
  model: LanguageModel;
  modelId: string;
} {
  switch (env.LLM_PROVIDER) {
    case "mistral": {
      const modelId = env.LLM_MODEL ?? DEFAULT_LLM_MODEL.mistral;
      const mistral = createMistral({ apiKey: env.MISTRAL_API_KEY });
      return { model: mistral(modelId), modelId };
    }
    case "google": {
      const modelId = env.LLM_MODEL ?? DEFAULT_LLM_MODEL.google;
      const google = createGoogleGenerativeAI({
        apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
      });
      return { model: google(modelId), modelId };
    }
    case "anthropic": {
      const modelId = env.LLM_MODEL ?? DEFAULT_LLM_MODEL.anthropic;
      const anthropic = createAnthropic({ apiKey: env.ANTHROPIC_API_KEY });
      return { model: anthropic(modelId), modelId };
    }
  }
}

type ProviderSettings = Pick<
  Parameters<typeof generateText>[0],
  "temperature" | "providerOptions"
>;

/**
 * Settings sent with every call, by provider.
 * - Claude Haiku 5.5 answers 400 to any sampling parameter (temperature,
 *   top_p, top_k), and thinks with effort "medium" by default: "low" keeps
 *   PO's replies and the extractions fast.
 * - The others take temperature 0: the same input gives the same output.
 */
function providerSettings(provider: LlmProvider): ProviderSettings {
  switch (provider) {
    case "anthropic":
      return {
        providerOptions: {
          anthropic: { effort: "low" } satisfies AnthropicLanguageModelOptions,
        },
      };
    case "mistral":
    case "google":
      return { temperature: 0 };
  }
}

/**
 * Anthropic compiles the schema of a strict structured output into a grammar
 * and refuses one too large (400 « The compiled grammar is too large »): the
 * call report's schema, Brief and Stratégie together, did so in production on
 * 10/11/2026. The same schema then goes through a plain « json » tool, not
 * strict: no grammar, the AI SDK checks the answer against the schema and
 * repairedOutput keeps what it can, as with the other providers.
 */
function grammarTooLarge(error: unknown): boolean {
  return (
    APICallError.isInstance(error) &&
    error.statusCode === 400 &&
    /grammar is too large|schema is too complex/i.test(error.message)
  );
}

function withJsonTool(settings: ProviderSettings): ProviderSettings {
  return {
    ...settings,
    providerOptions: {
      ...settings.providerOptions,
      anthropic: {
        ...settings.providerOptions?.anthropic,
        structuredOutputMode: "jsonTool",
      } satisfies AnthropicLanguageModelOptions,
    },
  };
}

/**
 * One piece of a system prompt. `stable`: identical from one call to the
 * next (rules) — never a name, a date, a page or an identifier.
 */
export type InstructionPart = { text: string; stable: boolean };

/**
 * The system prompt as the provider takes it. With Anthropic, the stable
 * parts come first and end on a cache breakpoint: tools (sent before the
 * system prompt) and rules are then read from the prompt cache, the
 * variable parts follow. Elsewhere, the parts are joined in their order.
 */
function systemPrompt(
  provider: LlmProvider,
  parts: InstructionPart[],
): string | SystemModelMessage[] {
  const join = (list: InstructionPart[]) => list.map((p) => p.text).join("");
  if (provider !== "anthropic") return join(parts);
  const stable = join(parts.filter((p) => p.stable));
  const variable = join(parts.filter((p) => !p.stable));
  return [
    {
      role: "system",
      content: stable,
      providerOptions: {
        anthropic: { cacheControl: { type: "ephemeral" } },
      },
    },
    ...(variable ? [{ role: "system" as const, content: variable }] : []),
  ];
}

/**
 * The configured chat model and its call settings (system prompt included),
 * for the assistant's streamed conversation: spread `settings` into the
 * call. The caller takes the quota request (one per message).
 */
export function getChatModel(instructions: InstructionPart[]): {
  model: LanguageModel;
  provider: string;
  modelId: string;
  settings: ProviderSettings & { system: string | SystemModelMessage[] };
} {
  const env = getServerEnv();
  const { model, modelId } = resolveModel(env);
  return {
    model,
    provider: env.LLM_PROVIDER,
    modelId,
    settings: {
      ...providerSettings(env.LLM_PROVIDER),
      system: systemPrompt(env.LLM_PROVIDER, instructions),
    },
  };
}

export type Extraction<T> = {
  output: T;
  provider: string;
  model: string;
  durationMs: number;
  inputTokens: number | undefined;
  outputTokens: number | undefined;
};

/**
 * Extracts structured data matching `schema` from `input`.
 *
 * `instructions` is our own fixed system prompt. `input` is untrusted data
 * (a transcript, an imported file): it only ever travels in the user message,
 * wrapped in a tag, and is never concatenated into the system prompt.
 */
export async function extract<T>(
  schema: z.ZodType<T>,
  input: string,
  instructions: string,
): Promise<Extraction<T>> {
  return generate(schema, `<data>\n${input}\n</data>`, instructions);
}

/**
 * Same as `extract`, the answer asked in two parts at the same time and
 * merged: one request of the member's quota, two calls to the model. For a
 * schema too large for Anthropic's strict output as a whole (the call
 * report): each part fits the grammar, so the answer always matches it. The
 * json tool it fell back to before returned a list as text seven times out
 * of nine on 03/12/2026 (the rest of the answer inside it) and the report
 * failed.
 */
export async function extractInParts<A extends object, B extends object>(
  parts: readonly [z.ZodType<A>, z.ZodType<B>],
  input: string,
  instructions: string,
): Promise<Extraction<A & B>> {
  await takeAiRequest();
  const startedAt = performance.now();
  const content = `<data>\n${input}\n</data>`;
  const [first, second] = await Promise.all([
    generate(parts[0], content, instructions, { metered: false }),
    generate(parts[1], content, instructions, { metered: false }),
  ]);
  const sum = (a: number | undefined, b: number | undefined) =>
    a === undefined || b === undefined ? undefined : a + b;
  return {
    ...first,
    output: { ...first.output, ...second.output },
    durationMs: Math.round(performance.now() - startedAt),
    inputTokens: sum(first.inputTokens, second.inputTokens),
    outputTokens: sum(first.outputTokens, second.outputTokens),
  };
}

/**
 * Same as `extract`, for a cron reading what arrived in po@'s box (a
 * counterpart's answer to a deal memo, lib/deals/memo-reply-read.ts): no
 * member is signed in, so no member's daily quota is taken. Never from a
 * user's gesture: those go through `extract` and its quota.
 */
export async function extractForCron<T>(
  schema: z.ZodType<T>,
  input: string,
  instructions: string,
): Promise<Extraction<T>> {
  return generate(schema, `<data>\n${input}\n</data>`, instructions, {
    metered: false,
  });
}

/**
 * Same as `extract`, for one image (a screenshot): the image travels alone in
 * the user message, as untrusted data. The default models read images
 * (ministral-14b, Claude Haiku 5.5: PNG, JPEG, WebP, GIF).
 */
export async function extractFromImage<T>(
  schema: z.ZodType<T>,
  image: { data: Uint8Array; mediaType: string },
  instructions: string,
): Promise<Extraction<T>> {
  return extractFromImages(schema, [image], instructions);
}

/**
 * Same as `extractFromImage`, for a few images read together (a moodboard):
 * they travel alone in one user message, as untrusted data.
 */
export async function extractFromImages<T>(
  schema: z.ZodType<T>,
  images: Array<{ data: Uint8Array; mediaType: string }>,
  instructions: string,
): Promise<Extraction<T>> {
  return generate(
    schema,
    // A file part with an image type: the AI SDK's form for images.
    images.map((image) => ({
      type: "file" as const,
      data: image.data,
      mediaType: image.mediaType,
    })),
    instructions,
  );
}

async function generate<T>(
  schema: z.ZodType<T>,
  content: UserContent,
  instructions: string,
  { metered = true }: { metered?: boolean } = {},
): Promise<Extraction<T>> {
  const env = getServerEnv();
  const { model, modelId } = resolveModel(env);
  if (metered) await takeAiRequest();
  const startedAt = performance.now();

  let output: T;
  let usage: LanguageModelUsage | undefined;
  const run = (settings: ProviderSettings) =>
    generateText({
      model,
      ...settings,
      system: instructions,
      messages: [{ role: "user", content }],
      output: Output.object({ schema }),
    });
  const settings = providerSettings(env.LLM_PROVIDER);
  try {
    const result = await run(settings).catch((error: unknown) => {
      if (env.LLM_PROVIDER !== "anthropic" || !grammarTooLarge(error))
        throw error;
      console.warn("[ai] schema too large for strict output: json tool");
      return run(withJsonTool(settings));
    });
    output = result.output;
    usage = result.usage;
  } catch (error) {
    const repaired = repairedOutput(error, schema);
    if (repaired === undefined) throw error;
    output = repaired;
    usage = NoObjectGeneratedError.isInstance(error) ? error.usage : undefined;
  }

  const durationMs = Math.round(performance.now() - startedAt);
  logAiUsage({
    kind: "extract",
    provider: env.LLM_PROVIDER,
    model: modelId,
    usage,
    durationMs,
  });
  return {
    output,
    provider: env.LLM_PROVIDER,
    model: modelId,
    durationMs,
    inputTokens: usage?.inputTokens,
    outputTokens: usage?.outputTokens,
  };
}
