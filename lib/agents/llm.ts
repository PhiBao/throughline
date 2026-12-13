import type { z } from "zod";
import { simulation } from "../security/flags";

export type LlmUsage = {
  inputTokens: number;
  outputTokens: number;
  model: string;
  latencyMs: number;
};

export type LlmJsonResult<T> = { data: T; usage: LlmUsage };

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

function config() {
  const baseUrl = (process.env.LLM_BASE_URL ?? "https://api.tokenfactory.nebius.com/v1").replace(/\/$/, "");
  const apiKey = process.env.LLM_API_KEY ?? process.env.TOKENFACTORY_API_KEY;
  const model = process.env.LLM_MODEL ?? "Qwen/Qwen3-30B-A3B-Instruct-2507";
  if (!apiKey) throw new Error("Missing LLM_API_KEY (or TOKENFACTORY_API_KEY)");
  return { baseUrl, apiKey, model };
}

export async function chat(messages: ChatMessage[], maxTokens = 1200): Promise<{ text: string; usage: LlmUsage }> {
  if (simulation("SIM_LLM_DOWN")) throw new Error("The model endpoint did not answer (simulated).");
  const { baseUrl, apiKey, model } = config();
  const started = Date.now();
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature: 0 }),
  });
  if (!response.ok) {
    const body = (await response.text()).slice(0, 300);
    throw new Error(`LLM request failed ${response.status}: ${body}`);
  }
  const json = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };
  const text = json.choices?.[0]?.message?.content ?? "";
  return {
    text,
    usage: {
      inputTokens: json.usage?.prompt_tokens ?? 0,
      outputTokens: json.usage?.completion_tokens ?? 0,
      model,
      latencyMs: Date.now() - started,
    },
  };
}

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return candidate.trim();
  return candidate.slice(start, end + 1);
}

/**
 * Calls the model and validates its JSON with a zod schema.
 * One repair retry on invalid output; the raw output is never trusted.
 */
export async function chatJson<T>(options: {
  system: string;
  user: string;
  schema: z.ZodType<T>;
  maxTokens?: number;
}): Promise<LlmJsonResult<T>> {
  const messages: ChatMessage[] = [
    { role: "system", content: options.system },
    { role: "user", content: options.user },
  ];
  let lastError = "";
  let inputTokens = 0;
  let outputTokens = 0;
  let model = "";
  const started = Date.now();
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await chat(messages, options.maxTokens ?? 1200);
    inputTokens += result.usage.inputTokens;
    outputTokens += result.usage.outputTokens;
    model = result.usage.model;
    try {
      const parsed = JSON.parse(extractJson(result.text));
      const data = options.schema.parse(parsed);
      return {
        data,
        usage: { inputTokens, outputTokens, model, latencyMs: Date.now() - started },
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      messages.push({ role: "assistant", content: result.text.slice(0, 4000) });
      messages.push({
        role: "user",
        content: `That was not valid JSON for the schema (${lastError}). Return only the corrected JSON object.`,
      });
    }
  }
  throw new Error(`LLM did not return valid JSON: ${lastError}`);
}
