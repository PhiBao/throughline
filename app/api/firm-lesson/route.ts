import { z } from "zod";
import { canRead, canWrite } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { draftFirmLesson } from "@/lib/memory/firm";
import { resolveDatapacks } from "@/lib/memory/read";
import { restListPromotedMemories } from "@/lib/meko/rest";
import { withMeko } from "@/lib/meko/transport";
import { addMemory, createConversation, promoteMemories } from "@/lib/meko/tools";
import { clientIp, rateLimit } from "@/lib/security/limits";

export const maxDuration = 45;

const BodySchema = z.union([
  z.object({ action: z.literal("draft"), clientId: z.string().min(1).max(40) }),
  z.object({
    action: z.literal("approve"),
    clientId: z.string().min(1).max(40),
    title: z.string().min(3).max(80),
    lesson: z.string().min(30).max(700),
  }),
]);

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canRead(role, "working")) {
    return Response.json({ error: "This view cannot read working memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!rateLimit(`firm-lesson:${clientIp(request)}`, 6, 60_000)) {
    return Response.json({ error: "Too many requests. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working || !datapacks.firm) {
    return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });
  }

  if (parsed.data.action === "draft") {
    const shared = (await restListPromotedMemories(datapacks.working)).map((row) => row.data);
    try {
      const result = await draftFirmLesson(client, shared);
      return Response.json({ title: result.lesson.title, lesson: result.lesson.lesson, flagged: result.flagged });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Draft failed." }, { status: 502 });
    }
  }

  if (parsed.data.action !== "approve") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const input = parsed.data;
  if (!canWrite(role, "shared")) {
    return Response.json({ error: "Only an advisor can promote a firm lesson." }, { status: 403 });
  }
  try {
    const memoryId = await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.firm as string,
        agentId: "firm-librarian",
        title: `Firm lesson: ${input.title}`,
        metadata: { kind: "firm-lesson", clientId: client.id },
      });
      const ctx = { datapackId: datapacks.firm as string, agentId: "firm-librarian", conversationId };
      const ids = await addMemory(mcp, ctx, `${input.title}\n\n${input.lesson}`, {
        kind: "firm-lesson",
        fromClient: client.id,
        approvedBy: role,
      });
      await promoteMemories(mcp, ctx, ids);
      return ids[0];
    });
    return Response.json({ memoryId, promoted: true });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Approve failed." }, { status: 502 });
  }
}
