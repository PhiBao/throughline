import { clientById } from "../data/fixtures";
import { restListDatapacks, restListPromotedMemories } from "../meko/rest";
import { withMeko } from "../meko/transport";
import { createConversation, listAllPrivateMemories, type MekoContext } from "../meko/tools";
import { readState, type MemoryIndexEntry, type StateArtifact } from "./state";
import type { Client } from "../types";

export type DatapackIds = { firm?: string; working?: string; shared?: string };

export type Workspace = {
  client: Client;
  datapacks: DatapackIds;
  state: StateArtifact | null;
  memories: MemoryIndexEntry[];
  sharedMemoryTexts: string[];
};

export async function resolveDatapacks(clientId: string): Promise<DatapackIds> {
  const all = await restListDatapacks(1000);
  const find = (name: string) => all.find((item) => item.datapack_name === name)?.datapack_id;
  return {
    firm: find("throughline-firm"),
    working: find(`throughline-client-${clientId}`),
    shared: find(`throughline-client-${clientId}-shared`),
  };
}

export async function openReaderContext(datapackId: string, title: string): Promise<MekoContext> {
  let ctx: MekoContext | null = null;
  await withMeko(async (client) => {
    const conversationId = await createConversation(client, {
      datapackId,
      agentId: "throughline-reader",
      title,
      metadata: { kind: "read" },
    });
    ctx = { datapackId, agentId: "throughline-reader", conversationId };
  });
  if (!ctx) throw new Error("could not open a Meko reader context");
  return ctx;
}

export async function readWorkspace(clientId: string): Promise<Workspace | null> {
  const client = clientById(clientId);
  if (!client) return null;
  const datapacks = await resolveDatapacks(clientId);

  const privateRows: { id: string; data: string }[] = [];
  let state: StateArtifact | null = null;
  if (datapacks.working) {
    const ctx = await openReaderContext(datapacks.working, `Read ${client.name} story`);
    state = await withMeko(async (mcp) => {
      privateRows.push(...(await listAllPrivateMemories(mcp, ctx)));
      const read = await readState(mcp, ctx, clientId, privateRows);
      return read.state;
    });
  }

  const promoted = datapacks.working ? await restListPromotedMemories(datapacks.working) : [];
  const textById = new Map<string, string>();
  for (const row of privateRows) textById.set(row.id, row.data);
  for (const row of promoted) textById.set(row.id, row.data);

  const memories = (state?.memories ?? [])
    .filter((entry) => textById.has(entry.memoryId))
    .map((entry) => ({ ...entry, text: textById.get(entry.memoryId) ?? entry.text }))
    .sort((a, b) => b.meetingDate.localeCompare(a.meetingDate));

  const sharedMemoryTexts = datapacks.shared
    ? (await restListPromotedMemories(datapacks.shared)).map((row) => row.data)
    : [];

  return { client, datapacks, state, memories, sharedMemoryTexts };
}

/** Reads only the client-visible datapack. Never touches working memory. */
export async function readSharedView(
  clientId: string,
): Promise<{ client: Client; shared: { id: string; text: string; createdAt?: string }[] } | null> {
  const client = clientById(clientId);
  if (!client) return null;
  const datapacks = await resolveDatapacks(clientId);
  if (!datapacks.shared) return { client, shared: [] };
  const shared = (await restListPromotedMemories(datapacks.shared)).map((row) => ({
    id: row.id,
    text: row.data,
    createdAt: row.created_at,
  }));
  return { client, shared };
}
