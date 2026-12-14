import { randomUUID } from "node:crypto";
import type { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import type { Brief, BriefItem, BriefSection, Client, Role } from "../types";
import { canRead } from "../auth/roles";
import { restListPromotedMemories, type PromotedMemory } from "../meko/rest";
import { withMeko } from "../meko/transport";
import {
  addMessage,
  createConversation,
  searchContext,
  searchKnowledge,
  searchMemory,
  trackTokens,
  type MekoContext,
} from "../meko/tools";
import type { DatapackIds } from "../memory/read";
import { chatJson } from "./llm";
import { AGENT_ROLES, agentSystemPrompt, type AgentRole } from "./roles";
import { AgentOutputSchema } from "./schemas";

export type BriefEvent =
  | { type: "agent_start"; agentId: string; agentName: string }
  | { type: "agent_done"; agentId: string; section: BriefSection }
  | { type: "agent_error"; agentId: string; message: string }
  | { type: "done"; brief: Brief }
  | { type: "error"; message: string };

export type Evidence = {
  label: string;
  kind: "memory" | "document" | "conversation";
  refId: string;
  text: string;
  note: string;
};

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

export function assembleEvidence(raw: {
  promoted: { id: string; data: string }[];
  memories: { id: string; memory: string; metadata?: Record<string, unknown> }[];
  documents: { documentId: string; text: string }[];
  firmChunks: FirmChunk[];
  conversationHits: { id: string; text: string }[];
}): Evidence[] {
  const evidence: Evidence[] = [];
  const seen = new Set<string>();
  const push = (kind: Evidence["kind"], refId: string, text: string, note: string) => {
    if (!refId || !text.trim()) return;
    const key = `${kind}:${refId}:${text.slice(0, 40)}`;
    if (seen.has(key)) return;
    seen.add(key);
    const prefix = kind === "memory" ? "M" : kind === "document" ? "D" : "C";
    evidence.push({
      label: `${prefix}${evidence.filter((item) => item.kind === kind).length + 1}`,
      kind,
      refId,
      text: clip(text, 600),
      note,
    });
  };

  for (const row of raw.promoted.slice(0, 25)) push("memory", row.id, row.data, "shared memory");
  for (const row of raw.memories) {
    const meta = row.metadata ?? {};
    const date = typeof meta.meetingDate === "string" ? meta.meetingDate : "";
    const type = typeof meta.type === "string" ? meta.type : "note";
    push("memory", row.id, row.memory, `private memory · ${type}${date ? ` · ${date}` : ""}`);
  }
  for (const doc of raw.documents) push("document", doc.documentId, doc.text, "knowledge base");
  for (const chunk of raw.firmChunks) {
    push(chunk.kind === "memory" ? "memory" : "document", chunk.refId, chunk.text, chunk.kind === "memory" ? "firm lesson" : "firm knowledge");
  }
  for (const hit of raw.conversationHits) push("conversation", hit.id, hit.text, "past conversation");
  return evidence;
}

export type FirmChunk = { refId: string; text: string; kind: "document" | "memory" };

/**
 * Firm context for every brief: the firm's knowledge-base passages plus its
 * promoted lessons. Promoted memories are read through REST because MCP search
 * does not return them (measured in the build).
 */
export async function gatherFirmChunks(firmDatapackId: string, queries: string[], cap = 8): Promise<FirmChunk[]> {
  const chunks: FirmChunk[] = [];
  const seen = new Set<string>();
  const add = (chunk: FirmChunk) => {
    const key = `${chunk.refId}:${chunk.text.slice(0, 60)}`;
    if (!chunk.refId || !chunk.text.trim() || seen.has(key) || chunks.length >= cap) return;
    seen.add(key);
    chunks.push(chunk);
  };

  for (const row of await restListPromotedMemories(firmDatapackId)) {
    add({ refId: row.id, text: row.data, kind: "memory" });
  }

  const kbChunks = await withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: firmDatapackId,
      agentId: "firm-researcher",
      title: "Firm knowledge for brief",
      metadata: { kind: "firm-read" },
    });
    const ctx: MekoContext = { datapackId: firmDatapackId, agentId: "firm-researcher", conversationId };
    const found: { refId: string; text: string }[] = [];
    for (const query of queries) {
      for (const row of await searchKnowledge(mcp, ctx, query, 2)) {
        found.push({ refId: String(row.document_id ?? row.id ?? ""), text: String(row.chunk_text ?? row.text ?? "") });
      }
    }
    return found;
  }).catch(() => [] as { refId: string; text: string }[]);

  for (const row of kbChunks) add({ ...row, kind: "document" });
  return chunks;
}

async function gatherEvidence(
  mcp: McpClient,
  ctx: MekoContext,
  role: AgentRole,
  client: Client,
  promoted: PromotedMemory[],
  firmChunks: FirmChunk[],
): Promise<Evidence[]> {
  const memories: { id: string; memory: string; metadata?: Record<string, unknown> }[] = [];
  const documents: { documentId: string; text: string }[] = [];

  for (const query of role.queries(client)) {
    memories.push(...(await searchMemory(mcp, ctx, query, 4)));
    for (const doc of await searchKnowledge(mcp, ctx, query, role.maxDocuments)) {
      documents.push({
        documentId: String(doc.document_id ?? doc.id ?? ""),
        text: String(doc.chunk_text ?? doc.text ?? ""),
      });
    }
  }

  const context = await searchContext(mcp, ctx, role.queries(client).join(" "), 5);
  const conversation = (context.results as Record<string, unknown> | undefined)?.conversation as
    | { hits?: Record<string, unknown>[] }
    | undefined;
  const conversationHits = (conversation?.hits ?? [])
    .map((hit) => ({
      id: String(hit.id ?? hit.conversation_id ?? ""),
      text: String(hit.text ?? hit.summary ?? hit.content ?? ""),
    }))
    .filter((hit) => hit.id && hit.text);

  return assembleEvidence({
    promoted: promoted.map((row) => ({ id: row.id, data: row.data })),
    memories,
    documents,
    firmChunks,
    conversationHits,
  });
}

function renderEvidence(evidence: Evidence[]): string {
  return evidence.map((item) => `[${item.label}] ${item.kind} · ${item.note}: ${item.text}`).join("\n");
}

async function runAgent(input: {
  client: Client;
  role: AgentRole;
  datapacks: DatapackIds;
  promoted: PromotedMemory[];
  firmChunks: FirmChunk[];
}): Promise<BriefSection> {
  const { client, role, datapacks, promoted, firmChunks } = input;
  if (!datapacks.working) throw new Error("no working datapack");
  return withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: datapacks.working as string,
      agentId: role.id,
      title: `${client.name} brief - ${role.name}`,
      metadata: { kind: "brief", clientId: client.id, agentRole: role.id },
    });
    const ctx: MekoContext = { datapackId: datapacks.working as string, agentId: role.id, conversationId };

    const evidence = await gatherEvidence(mcp, ctx, role, client, promoted, firmChunks);
    const user = [
      `Client: ${client.name} (${client.household}), age ${client.age}. ${client.occupation}. Risk profile: ${client.risk}.`,
      `Next meeting: ${client.nextMeeting.at} - ${client.nextMeeting.purpose}.`,
      `Advisor's summary of the client: ${client.summary}`,
      "",
      "Evidence from the datapack:",
      renderEvidence(evidence),
      "",
      `Prepare the ${role.name} part of the pre-meeting brief.`,
    ].join("\n");

    const { data, usage } = await chatJson({
      system: agentSystemPrompt(role),
      user,
      schema: AgentOutputSchema,
      maxTokens: 900,
    });

    const items = buildItems(data, evidence);

    await addMessage(mcp, ctx, {
      input: `Prepare the ${role.name} part of the brief for ${client.name}.`,
      output: JSON.stringify({ items: items.map((item) => ({ headline: item.headline, kind: item.kind })) }),
      reasoning: items.map((item) => item.reasoning).join(" "),
      plan: [`retrieved ${evidence.length} sources`, `proposed ${items.length} items`],
    });
    await trackTokens(mcp, ctx, {
      name: `brief:${role.id}`,
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      model: usage.model,
    });

    return {
      agentId: role.id,
      agentName: role.name,
      remit: role.remit,
      items,
      error: null,
      tokens: { input: usage.inputTokens, output: usage.outputTokens },
      conversationId,
      model: usage.model,
    };
  });
}

function mergeSections(sections: BriefSection[]): BriefSection[] {
  const seen = new Set<string>();
  return sections.map((section) => {
    const items = section.items.filter((item) => {
      const key = item.headline.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { ...section, items };
  });
}

export function buildItems(
  output: { items: { headline: string; detail: string; kind: BriefItem["kind"]; sourceIds: string[]; reasoning: string }[] },
  evidence: Evidence[],
): BriefItem[] {
  const byLabel = new Map(evidence.map((item) => [item.label, item]));
  const items: BriefItem[] = [];
  for (const item of output.items) {
    const valid = item.sourceIds.filter((label) => byLabel.has(label));
    if (!valid.length) continue;
    const refs = (kind: Evidence["kind"]) =>
      [...new Set(valid.map((label) => byLabel.get(label)!).filter((source) => source.kind === kind).map((source) => source.refId))];
    items.push({
      id: randomUUID(),
      headline: item.headline,
      detail: item.detail,
      kind: item.kind,
      memoryIds: refs("memory"),
      documentIds: refs("document"),
      conversationIds: refs("conversation"),
      reasoning: item.reasoning,
    });
  }
  return items;
}

export async function runBrief(input: {
  client: Client;
  datapacks: DatapackIds;
  role: Role;
  onEvent?: (event: BriefEvent) => void;
}): Promise<Brief> {
  const { client, datapacks, role, onEvent } = input;
  if (!canRead(role, "working") || !datapacks.working) throw new Error("role cannot read working memory");
  const promoted = await restListPromotedMemories(datapacks.working);
  const firmQueries = [...new Set(AGENT_ROLES.flatMap((agentRole) => agentRole.queries(client)))];
  const firmChunks = datapacks.firm
    ? await gatherFirmChunks(datapacks.firm, firmQueries).catch(() => [] as FirmChunk[])
    : [];

  const sections = await Promise.all(
    AGENT_ROLES.map(async (agentRole) => {
      onEvent?.({ type: "agent_start", agentId: agentRole.id, agentName: agentRole.name });
      try {
        const section = await runAgent({ client, role: agentRole, datapacks, promoted, firmChunks });
        onEvent?.({ type: "agent_done", agentId: agentRole.id, section });
        return section;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const section: BriefSection = {
          agentId: agentRole.id,
          agentName: agentRole.name,
          remit: agentRole.remit,
          items: [],
          error: message,
          tokens: { input: 0, output: 0 },
        };
        onEvent?.({ type: "agent_error", agentId: agentRole.id, message });
        return section;
      }
    }),
  );

  const merged = mergeSections(sections);
  const sourceCount = new Set(
    merged.flatMap((section) =>
      section.items.flatMap((item) => [...item.memoryIds, ...item.documentIds, ...item.conversationIds]),
    ),
  ).size;
  const brief: Brief = {
    clientId: client.id,
    preparedAt: new Date().toISOString(),
    sections: merged,
    sourceCount,
    totalTokens: merged.reduce((total, section) => total + section.tokens.input + section.tokens.output, 0),
  };
  return brief;
}
