import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import type { StoredMemory } from "../types";
import { callMeko } from "./transport";

export type MekoContext = {
  datapackId: string;
  agentId: string;
  conversationId: string;
};

export type NewConversation = {
  datapackId: string;
  agentId: string;
  title: string;
  metadata?: Record<string, unknown>;
};

function contextArgs(ctx: MekoContext): Record<string, unknown> {
  return {
    datapack_id: ctx.datapackId,
    agent_id: ctx.agentId,
    conversation_id: ctx.conversationId,
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export async function createConversation(client: Client, input: NewConversation): Promise<string> {
  const result = await callMeko<Record<string, unknown>>(client, "conversation_create", {
    datapack_id: input.datapackId,
    agent_id: input.agentId,
    title: input.title,
    metadata: JSON.stringify(input.metadata ?? {}),
  });
  if (!result.ok) throw new Error(`conversation_create failed: ${result.error?.code} ${result.error?.detail}`);
  const id = result.data?.id ?? asRecord(result.data?.data).conversation_id;
  if (typeof id !== "string") throw new Error("conversation_create returned no id");
  return id;
}

export async function addMessage(
  client: Client,
  ctx: MekoContext,
  message: { input: string; output: string; reasoning?: string; plan?: string[] },
): Promise<void> {
  const result = await callMeko(client, "conversation_add_message", {
    ...contextArgs(ctx),
    input: message.input,
    output: message.output,
    ...(message.reasoning ? { reasoning: message.reasoning } : {}),
    ...(message.plan ? { plan: message.plan } : {}),
  });
  if (!result.ok) throw new Error(`conversation_add_message failed: ${result.error?.code} ${result.error?.detail}`);
}

export async function getConversation(
  client: Client,
  ctx: MekoContext,
  includeMessages = true,
): Promise<Record<string, unknown>> {
  const result = await callMeko<Record<string, unknown>>(client, "conversation_get", {
    ...contextArgs(ctx),
    include_messages: includeMessages,
  });
  if (!result.ok) throw new Error(`conversation_get failed: ${result.error?.code} ${result.error?.detail}`);
  return asRecord(result.data);
}

export async function addMemory(
  client: Client,
  ctx: MekoContext,
  text: string,
  metadata: Record<string, unknown>,
): Promise<string[]> {
  const result = await callMeko<Record<string, unknown>>(client, "memory_add", {
    ...contextArgs(ctx),
    text,
    metadata: JSON.stringify(metadata),
  });
  if (!result.ok) throw new Error(`memory_add failed: ${result.error?.code} ${result.error?.detail}`);
  const rows = (result.data?.results ?? asRecord(result.data?.data).results) as { id?: string }[] | undefined;
  return (rows ?? []).map((row) => row.id).filter((id): id is string => Boolean(id));
}

export async function searchMemory(
  client: Client,
  ctx: MekoContext,
  query: string,
  limit = 10,
): Promise<StoredMemory[]> {
  const result = await callMeko<Record<string, unknown>>(client, "memory_search", {
    ...contextArgs(ctx),
    query,
    limit,
  });
  if (!result.ok) throw new Error(`memory_search failed: ${result.error?.code} ${result.error?.detail}`);
  const rows = (result.data?.results ?? asRecord(result.data?.data).results ?? []) as StoredMemory[];
  return rows;
}

export async function searchContext(
  client: Client,
  ctx: MekoContext,
  query: string,
  limit = 10,
): Promise<Record<string, unknown>> {
  const result = await callMeko<Record<string, unknown>>(client, "context_search", {
    ...contextArgs(ctx),
    query,
    limit,
  });
  if (!result.ok) throw new Error(`context_search failed: ${result.error?.code} ${result.error?.detail}`);
  return asRecord(result.data);
}

export async function searchKnowledge(
  client: Client,
  ctx: MekoContext,
  query: string,
  limit = 6,
): Promise<Record<string, unknown>[]> {
  const result = await callMeko<Record<string, unknown>>(client, "knowledgebase_search", {
    ...contextArgs(ctx),
    query,
    limit,
  });
  if (!result.ok) throw new Error(`knowledgebase_search failed: ${result.error?.code} ${result.error?.detail}`);
  const data = asRecord(result.data);
  const rows = data.results ?? asRecord(data.data).results ?? [];
  return Array.isArray(rows) ? (rows as Record<string, unknown>[]) : [];
}

export async function listMemories(
  client: Client,
  ctx: MekoContext,
  page = 1,
  pageSize = 100,
): Promise<{ memories: StoredMemory[]; totalPages: number }> {
  const result = await callMeko<Record<string, unknown>>(client, "memory_get_all", {
    ...contextArgs(ctx),
    page,
    page_size: pageSize,
  });
  if (!result.ok) throw new Error(`memory_get_all failed: ${result.error?.code} ${result.error?.detail}`);
  const data = asRecord(result.data);
  const inner = asRecord(data.data);
  const rows = (data.memories ?? inner.memories ?? data.results ?? inner.results ?? []) as StoredMemory[];
  const totalPages = Number(data.total_pages ?? inner.total_pages ?? 1);
  return { memories: rows, totalPages };
}

export async function updateMemory(
  client: Client,
  ctx: MekoContext,
  memoryId: string,
  text: string,
  metadata?: Record<string, unknown>,
): Promise<void> {
  const result = await callMeko(client, "memory_update", {
    ...contextArgs(ctx),
    memory_id: memoryId,
    text,
    ...(metadata ? { metadata: JSON.stringify(metadata) } : {}),
  });
  if (!result.ok) throw new Error(`memory_update failed: ${result.error?.code} ${result.error?.detail}`);
}

export async function promoteMemories(
  client: Client,
  ctx: MekoContext,
  memoryIds: string[],
): Promise<void> {
  const result = await callMeko(client, "memory_promote", {
    ...contextArgs(ctx),
    memory_ids: memoryIds,
  });
  if (!result.ok) throw new Error(`memory_promote failed: ${result.error?.code} ${result.error?.detail}`);
}

export async function deleteMemory(client: Client, ctx: MekoContext, memoryId: string): Promise<void> {
  const result = await callMeko(client, "memory_delete_by_id", {
    ...contextArgs(ctx),
    memory_id: memoryId,
  });
  if (!result.ok) throw new Error(`memory_delete_by_id failed: ${result.error?.code} ${result.error?.detail}`);
}

export async function putArtifact(
  client: Client,
  ctx: MekoContext,
  artifact: { filename: string; contentBase64: string; contentType: string },
): Promise<string> {
  const result = await callMeko<Record<string, unknown>>(client, "artifact_put", {
    ...contextArgs(ctx),
    filename: artifact.filename,
    content_base64: artifact.contentBase64,
    content_type: artifact.contentType,
  });
  if (!result.ok) throw new Error(`artifact_put failed: ${result.error?.code} ${result.error?.detail}`);
  const hash = result.data?.content_hash ?? asRecord(result.data?.data).content_hash;
  if (typeof hash !== "string") throw new Error("artifact_put returned no content hash");
  return hash;
}

export async function getArtifact(
  client: Client,
  ctx: MekoContext,
  contentHash: string,
): Promise<unknown> {
  const result = await callMeko<Record<string, unknown>>(client, "artifact_get", {
    ...contextArgs(ctx),
    content_hash: contentHash,
  });
  if (!result.ok) throw new Error(`artifact_get failed: ${result.error?.code} ${result.error?.detail}`);
  return result.data;
}

export async function trackTokens(
  client: Client,
  ctx: MekoContext,
  usage: { name: string; inputTokens: number; outputTokens: number; model: string },
): Promise<void> {
  const result = await callMeko(client, "track_token_usage", {
    conversation_id: ctx.conversationId,
    datapack_id: ctx.datapackId,
    name: usage.name,
    input_tokens: usage.inputTokens,
    output_tokens: usage.outputTokens,
    total_tokens: usage.inputTokens + usage.outputTokens,
    model: usage.model,
  });
  if (!result.ok) throw new Error(`track_token_usage failed: ${result.error?.code} ${result.error?.detail}`);
}

export type SelfLearningStatus = {
  quality: { pct: number; searches: number; high: number };
  todos: {
    id: string;
    state: string;
    title: string;
    why: string;
    searches: number;
    examples?: { log_id: string; label: string; detail: string; count: number }[];
  }[];
};

export async function selfLearningStatus(
  client: Client,
  ctx: MekoContext,
  last = "14d",
): Promise<SelfLearningStatus> {
  const result = await callMeko<SelfLearningStatus>(client, "selflearning_status", {
    datapack_id: ctx.datapackId,
    conversation_id: ctx.conversationId,
    last,
  });
  if (!result.ok || !result.data) throw new Error(`selflearning_status failed: ${result.error?.detail}`);
  return result.data;
}

export async function selfLearningVerify(
  client: Client,
  ctx: MekoContext,
  logId: string,
): Promise<{ outcome: string; indexing?: boolean; nothing_added_since_last_run?: boolean }> {
  const result = await callMeko<Record<string, unknown>>(client, "selflearning_verify", {
    datapack_id: ctx.datapackId,
    conversation_id: ctx.conversationId,
    log_id: logId,
  });
  if (!result.ok || !result.data) throw new Error(`selflearning_verify failed: ${result.error?.detail}`);
  return result.data as { outcome: string };
}

export async function listAllPrivateMemories(
  client: Client,
  ctx: MekoContext,
): Promise<{ id: string; data: string }[]> {
  const rows: { id: string; data: string }[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await callMeko<Record<string, unknown>>(client, "memory_get_all", {
      ...contextArgs(ctx),
      page,
      page_size: 100,
    });
    const data = res.data as { memories?: { id: string; data: string }[]; total_pages?: number } | undefined;
    rows.push(...(data?.memories ?? []));
    totalPages = data?.total_pages ?? 1;
    page += 1;
  } while (page <= totalPages);
  return rows;
}
