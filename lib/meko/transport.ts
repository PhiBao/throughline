import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { requireEnv } from "../env";
import { simulation } from "../security/flags";

export type MekoToolResult<T = unknown> = {
  ok: boolean;
  data?: T;
  raw: string;
  error?: { code?: string; detail?: string; retryable?: boolean };
};

export class MekoError extends Error {
  code: string;
  detail: string;
  retryable: boolean;
  constructor(code: string, detail: string, retryable = false) {
    super(`${code}: ${detail}`);
    this.name = "MekoError";
    this.code = code;
    this.detail = detail;
    this.retryable = retryable;
  }
}

function parseContent(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/**
 * Opens one MCP connection to Meko, runs fn with it, and always closes it.
 * One connection per server request keeps serverless execution safe.
 */
export async function withMeko<T>(
  fn: (client: Client) => Promise<T>,
): Promise<T> {
  if (simulation("SIM_MEKO_DOWN")) {
    throw new MekoError("MEKO_UNAVAILABLE", "Meko is unreachable (simulated).", true);
  }
  const url = new URL(process.env.MEKO_MCP_URL ?? "https://mcp.mekodata.ai/mcp");
  const apiKey = requireEnv("MEKO_API_KEY");
  const transport = new StreamableHTTPClientTransport(url, {
    requestInit: {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "User-Agent": "throughline/0.1",
      },
    },
  });
  const client = new Client({ name: "throughline", version: "0.1.0" });
  await client.connect(transport);
  try {
    return await fn(client);
  } finally {
    await client.close().catch(() => undefined);
  }
}

/**
 * Calls one Meko tool and normalises Meko's error envelope.
 * Meko returns tool errors as JSON in the text content, not as MCP errors.
 */
export async function callMeko<T = unknown>(
  client: Client,
  name: string,
  args: Record<string, unknown>,
): Promise<MekoToolResult<T>> {
  if (simulation("SIM_QUOTA")) {
    return {
      ok: false,
      raw: "",
      error: { code: "FREE_TIER_LIMIT", detail: "The context search limit for this plan is reached (simulated).", retryable: false },
    };
  }
  const result = await client.callTool({ name, arguments: args });
  const content = Array.isArray(result.content) ? result.content : [];
  const text = content
    .filter((part): part is { type: "text"; text: string } => part.type === "text")
    .map((part) => part.text)
    .join("\n");
  const parsed = parseContent(text) as Record<string, unknown> | string;
  const isObject = parsed !== null && typeof parsed === "object";
  const errorShape = isObject
    ? (parsed as Record<string, unknown>).error ?? (parsed as Record<string, unknown>).detail
    : undefined;
  const isError = Boolean(result.isError) || Boolean(errorShape);
  if (isError) {
    const errorObject = isObject
      ? ((parsed as Record<string, unknown>).error as Record<string, unknown> | undefined)
      : undefined;
    const code = String(
      (errorObject?.code as string | undefined) ??
        (typeof errorShape === "string" ? errorShape : "MEKO_TOOL_ERROR"),
    );
    const detail = String(
      (errorObject?.detail as string | undefined) ??
        (errorObject?.message as string | undefined) ??
        (typeof errorShape === "string" ? errorShape : text),
    );
    const retryable = /rate|timeout|unavailable|retry/i.test(code + detail);
    return { ok: false, raw: text, error: { code, detail, retryable } };
  }
  return { ok: true, data: parsed as T, raw: text };
}
