import { createHash } from "node:crypto";
import type { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import { firmDocuments, clients } from "./fixtures";
import type { Client, DocumentRef } from "../types";
import { callMeko, withMeko } from "../meko/transport";
import { createConversation, addMemory, promoteMemories, listAllPrivateMemories } from "../meko/tools";
import { emptyState, readState, writeState } from "../memory/state";
import { restCreateDatapack, restDescribeDatapack, restFindDatapack, restListPromotedMemories } from "../meko/rest";

export type SeedReport = {
  datapacks: Record<string, string>;
  documentsUploaded: number;
  documentsSkipped: number;
  memoriesAdded: number;
  memoriesPromoted: number;
  clientsSkipped: string[];
  artifacts: number;
  indexed: number;
};

type Ctx = { datapackId: string; agentId: string; conversationId: string };

const SEEDER = "throughline-seeder";

async function ensureDatapack(name: string, description: string): Promise<{ id: string; created: boolean }> {
  const existing = await restFindDatapack(name);
  if (existing) return { id: existing.datapack_id, created: false };
  const created = await restCreateDatapack(name, description);
  return { id: created.datapack_id, created: true };
}

async function openSeedConversation(client: McpClient, datapackId: string, title: string): Promise<Ctx> {
  const conversationId = await createConversation(client, {
    datapackId,
    agentId: SEEDER,
    title,
    metadata: { kind: "seed" },
  });
  return { datapackId, agentId: SEEDER, conversationId };
}

async function uploadDocument(client: McpClient, ctx: Ctx, doc: DocumentRef): Promise<"uploaded" | "skipped"> {
  const bytes = Buffer.from(doc.content, "utf8");
  const contentHash = createHash("sha256").update(bytes).digest("hex");
  const result = await callMeko<Record<string, unknown>>(client, "knowledgebase_upload_document", {
    conversation_id: ctx.conversationId,
    datapack_id: ctx.datapackId,
    agent_id: ctx.agentId,
    filename: doc.filename,
    size: bytes.length,
    content_hash: contentHash,
    content_head_base64: bytes.subarray(0, 3072).toString("base64"),
  });
  if (!result.ok) throw new Error(`upload_document ${doc.filename}: ${result.error?.detail}`);
  const data = result.data ?? {};
  if (data.already_uploaded) return "skipped";

  const fields = (data.fields ?? {}) as Record<string, string>;
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  form.append("file", new Blob([bytes]), doc.filename);
  const upload = await fetch(String(data.url), { method: "POST", body: form });
  if (!upload.ok) throw new Error(`S3 upload ${doc.filename}: ${upload.status}`);

  const documentKey = String(data.key);
  for (let attempt = 0; attempt < 30; attempt++) {
    const status = await callMeko<Record<string, unknown>>(client, "knowledgebase_document_status", {
      conversation_id: ctx.conversationId,
      datapack_id: ctx.datapackId,
      document_key: documentKey,
    });
    const state = (status.data as Record<string, unknown> | undefined)?.state;
    if (state === "completed") return "uploaded";
    if (state === "failed" || state === "abandoned" || state === "oversized") {
      throw new Error(`indexing ${doc.filename}: ${String((status.data as Record<string, unknown>).message)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  throw new Error(`indexing timed out: ${doc.filename}`);
}

/**
 * Rebuilds the display index (memory id -> type, meeting, quote, status) from
 * live Meko data and writes it as the versioned state artifact. Idempotent.
 */
async function reindexClient(
  client: McpClient,
  clientData: Client,
  workingId: string,
  ctx: Ctx,
  report: SeedReport,
): Promise<void> {
  const priv = await listAllPrivateMemories(client, ctx);
  const promoted = await restListPromotedMemories(workingId);
  const byText = new Map<string, { id: string; status: "shared" | "private" }>();
  for (const row of promoted) if (!byText.has(row.data)) byText.set(row.data, { id: row.id, status: "shared" });
  for (const row of priv) if (!byText.has(row.data)) byText.set(row.data, { id: row.id, status: "private" });

  const memories = [];
  for (const meeting of clientData.meetings) {
    for (const memory of meeting.memories) {
      const hit = byText.get(memory.text);
      if (!hit) continue;
      memories.push({
        memoryId: hit.id,
        text: memory.text,
        type: memory.type,
        meetingId: meeting.id,
        meetingDate: meeting.date,
        quote: memory.quote,
        status: hit.status,
      });
    }
  }

  const previous = await readState(client, ctx, clientData.id, priv);
  const state = previous.state ?? emptyState(clientData.id);
  state.memories = memories;
  await writeState(client, ctx, clientData.id, state, previous.pointerId);
  report.artifacts += 1;
  report.indexed += memories.length;
}

async function seedClient(client: McpClient, clientData: Client, workingId: string, sharedId: string, report: SeedReport) {
  const describe = await restDescribeDatapack(workingId);
  if (!process.env.SEED_FORCE && describe.memory_count + describe.collective_memory_count > 0) {
    report.clientsSkipped.push(clientData.id);
    if (process.env.SEED_REINDEX) {
      const ctx = await openSeedConversation(client, workingId, `Reindex ${clientData.name}`);
      await reindexClient(client, clientData, workingId, ctx, report);
    }
    return;
  }

  const working = await openSeedConversation(client, workingId, `Seed ${clientData.name} working memory`);

  for (const doc of clientData.documents) {
    const outcome = await uploadDocument(client, working, doc);
    report[outcome === "uploaded" ? "documentsUploaded" : "documentsSkipped"] += 1;
  }

  const promoted: string[] = [];
  const planBytes = Buffer.from(JSON.stringify(clientData.plan, null, 2)).toString("base64");
  const planArtifact = await callMeko<Record<string, unknown>>(client, "artifact_put", {
    ...workingArgs(working),
    filename: `plan-inputs-${clientData.id}.json`,
    content_base64: planBytes,
    content_type: "application/json",
  });
  if (!planArtifact.ok) throw new Error(`plan artifact: ${planArtifact.error?.detail}`);
  report.artifacts += 1;

  for (const meeting of clientData.meetings) {
    for (const memory of meeting.memories) {
      const ids = await addMemory(client, working, memory.text, {
        kind: "memory",
        key: memory.key,
        clientId: clientData.id,
        meetingId: meeting.id,
        meetingDate: meeting.date,
        type: memory.type,
        quote: memory.quote,
        status: memory.status,
      });
      report.memoriesAdded += ids.length;
      if (memory.status === "shared") promoted.push(...ids);
    }
  }
  if (promoted.length) {
    for (let index = 0; index < promoted.length; index += 25) {
      await promoteMemories(client, working, promoted.slice(index, index + 25));
    }
    report.memoriesPromoted += promoted.length;
  }

  await reindexClient(client, clientData, workingId, working, report);

  const shared = await openSeedConversation(client, sharedId, `Seed ${clientData.name} shared view`);
  const summary = await addMemory(
    client,
    shared,
    `Shared plan snapshot for ${clientData.name}: retirement target age ${clientData.plan.retireAge}, ${clientData.plan.goals.length} funded goals on file.`,
    { kind: "shared-summary", clientId: clientData.id },
  );
  await promoteMemories(client, shared, summary);
}

function workingArgs(ctx: Ctx) {
  return {
    conversation_id: ctx.conversationId,
    datapack_id: ctx.datapackId,
    agent_id: ctx.agentId,
  };
}

export async function seedAll(log: (line: string) => void = console.log): Promise<SeedReport> {
  const report: SeedReport = {
    datapacks: {},
    documentsUploaded: 0,
    documentsSkipped: 0,
    memoriesAdded: 0,
    memoriesPromoted: 0,
    clientsSkipped: [],
    artifacts: 0,
    indexed: 0,
  };

  const firm = await ensureDatapack("throughline-firm", "Throughline firm knowledge: planning and compliance standards");
  report.datapacks.firm = firm.id;
  log(`firm datapack ${firm.created ? "created" : "already seeded"}`);

  await withMeko(async (client) => {
    const firmCtx = await openSeedConversation(client, firm.id, "Seed firm knowledge");
    if (firm.created) {
      for (const doc of firmDocuments) {
        const outcome = await uploadDocument(client, firmCtx, doc);
        report[outcome === "uploaded" ? "documentsUploaded" : "documentsSkipped"] += 1;
      }
    }

    for (const clientData of clients) {
      const working = await ensureDatapack(
        `throughline-client-${clientData.id}`,
        `Throughline working memory for ${clientData.name}`,
      );
      const shared = await ensureDatapack(
        `throughline-client-${clientData.id}-shared`,
        `Throughline client-visible workspace for ${clientData.name}`,
      );
      report.datapacks[`${clientData.id}:working`] = working.id;
      report.datapacks[`${clientData.id}:shared`] = shared.id;
      await seedClient(client, clientData, working.id, shared.id, report);
      log(
        `client ${clientData.id}: ${working.created ? "seeded" : "datapack exists"} (working ${working.id}, shared ${shared.id})`,
      );
    }
  });

  return report;
}
