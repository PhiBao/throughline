import type { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import type { AuditEntry, MemoryType, Proposal } from "../types";
import { getArtifact, listAllPrivateMemories, putArtifact, updateMemory, addMemory, type MekoContext } from "../meko/tools";

export type MemoryIndexEntry = {
  memoryId: string;
  text: string;
  type: MemoryType;
  meetingId: string;
  meetingDate: string;
  quote: string;
  status: "shared" | "private" | "retired";
};

export type BriefRecord = {
  id: string;
  artifactHash: string;
  preparedAt: string;
};

export type StateArtifact = {
  version: number;
  clientId: string;
  memories: MemoryIndexEntry[];
  proposals: Proposal[];
  audit: AuditEntry[];
  briefs: BriefRecord[];
  plans?: { id: string; artifactHash: string; at: string }[];
  updatedAt: string;
};

export const POINTER_PREFIX = "THROUGHLINE_STATE";

export function pointerText(clientId: string, hash: string): string {
  return `${POINTER_PREFIX} ${clientId} ${hash}`;
}

export function emptyState(clientId: string): StateArtifact {
  return {
    version: 2,
    clientId,
    memories: [],
    proposals: [],
    audit: [],
    briefs: [],
    plans: [],
    updatedAt: new Date().toISOString(),
  };
}

export async function readState(
  client: McpClient,
  ctx: MekoContext,
  clientId: string,
  privateRows?: { id: string; data: string }[],
): Promise<{ state: StateArtifact | null; pointerId: string | null }> {
  const rows = privateRows ?? (await listAllPrivateMemories(client, ctx));
  const pointer = rows.find((row) => row.data.startsWith(`${POINTER_PREFIX} ${clientId} `));
  if (!pointer) return { state: null, pointerId: null };
  const hash = pointer.data.split(" ").pop();
  if (!hash) return { state: null, pointerId: pointer.id };
  const artifact = (await getArtifact(client, ctx, hash)) as { content_base64?: string } | undefined;
  if (!artifact?.content_base64) return { state: null, pointerId: pointer.id };
  const parsed = JSON.parse(Buffer.from(artifact.content_base64, "base64").toString("utf8")) as StateArtifact;
  return { state: parsed, pointerId: pointer.id };
}

export async function writeState(
  client: McpClient,
  ctx: MekoContext,
  clientId: string,
  state: StateArtifact,
  pointerId: string | null,
): Promise<{ hash: string; pointerId: string }> {
  state.updatedAt = new Date().toISOString();
  const content = Buffer.from(JSON.stringify(state, null, 2)).toString("base64");
  const hash = await putArtifact(client, ctx, {
    filename: `throughline-state-${clientId}.json`,
    contentBase64: content,
    contentType: "application/json",
  });
  if (pointerId) {
    await updateMemory(client, ctx, pointerId, pointerText(clientId, hash));
    return { hash, pointerId };
  }
  const ids = await addMemory(client, ctx, pointerText(clientId, hash), {
    kind: "state-pointer",
    clientId,
    artifactHash: hash,
  });
  return { hash, pointerId: ids[0] ?? "" };
}
