import { z } from "zod";
import { canRead } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { resolveDatapacks } from "@/lib/memory/read";
import { resolveSources, type ResolvableDocument, type ResolvableMemory } from "@/lib/memory/resolve";
import { withMeko } from "@/lib/meko/transport";
import { createConversation, listAllPrivateMemories, type MekoContext } from "@/lib/meko/tools";
import { restListPromotedMemories } from "@/lib/meko/rest";

export const maxDuration = 30;

const BodySchema = z.object({
  clientId: z.string().min(1).max(40),
  memoryIds: z.array(z.string().max(80)).max(20),
  documentIds: z.array(z.string().max(80)).max(20),
  conversationIds: z.array(z.string().max(80)).max(20),
});

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canRead(role, "working")) {
    return Response.json({ error: "This view cannot read working memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });

  const memories: ResolvableMemory[] = [];
  await withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: datapacks.working as string,
      agentId: "throughline-reader",
      title: "Resolve sources",
      metadata: { kind: "read" },
    });
    const ctx: MekoContext = {
      datapackId: datapacks.working as string,
      agentId: "throughline-reader",
      conversationId,
    };
    for (const row of await listAllPrivateMemories(mcp, ctx)) {
      memories.push({ id: row.id, text: row.data, note: "private" });
    }
  });
  for (const row of await restListPromotedMemories(datapacks.working)) {
    memories.push({ id: row.id, text: row.data, note: "shared" });
  }

  const documents: ResolvableDocument[] = [];
  if (datapacks.firm) {
    documents.push(...(await listDocuments(datapacks.firm)));
  }
  documents.push(...(await listDocuments(datapacks.working)));

  const sources = resolveSources({
    memoryIds: parsed.data.memoryIds,
    documentIds: parsed.data.documentIds,
    conversationIds: parsed.data.conversationIds,
    memories,
    documents,
  });
  return Response.json({ sources });
}

async function listDocuments(datapackId: string): Promise<ResolvableDocument[]> {
  const base = process.env.MEKO_API_BASE_URL ?? "https://api.mekodata.ai/api/v1";
  const response = await fetch(`${base}/datapacks/${datapackId}/knowledge-bases/documents?page=1&page_size=200`, {
    headers: {
      Authorization: `Bearer ${process.env.MEKO_API_KEY}`,
      "User-Agent": "throughline/0.1",
    },
  });
  if (!response.ok) return [];
  const json = (await response.json()) as { data?: { items?: { id: string; document_name: string }[] } };
  return (json.data?.items ?? []).map((item) => ({ id: item.id, name: item.document_name }));
}
