import { z } from "zod";
import { canRead, canWrite } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { resolveDatapacks } from "@/lib/memory/read";
import { withMeko } from "@/lib/meko/transport";
import {
  addMemory,
  createConversation,
  selfLearningStatus,
  selfLearningVerify,
} from "@/lib/meko/tools";
import { clientIp, rateLimit } from "@/lib/security/limits";

export const maxDuration = 45;

export async function GET(request: Request) {
  const role = await currentRole();
  if (!canRead(role, "working")) {
    return Response.json({ error: "This view cannot read working memory." }, { status: 403 });
  }
  const clientId = new URL(request.url).searchParams.get("clientId") ?? "";
  const client = clientById(clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });

  try {
    const result = await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working as string,
        agentId: "gap-agent",
        title: "Check memory gaps",
      });
      const ctx = { datapackId: datapacks.working as string, agentId: "gap-agent", conversationId };
      const status = await selfLearningStatus(mcp, ctx, "14d");
      const todo = status.todos.find((item) => item.id === "add_context");
      return {
        quality: status.quality,
        todo: todo
          ? { id: todo.id, title: todo.title, why: todo.why, searches: todo.searches, examples: todo.examples ?? [] }
          : null,
      };
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Gap check failed." }, { status: 502 });
  }
}

const BodySchema = z.object({
  clientId: z.string().min(1).max(40),
  logId: z.string().min(1).max(80),
  fact: z.string().min(10).max(1000),
});

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canWrite(role, "working")) {
    return Response.json({ error: "This view cannot add to working memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!rateLimit(`gaps:${clientIp(request)}`, 6, 60_000)) {
    return Response.json({ error: "Too many replays. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });

  try {
    const result = await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working as string,
        agentId: "gap-agent",
        title: "Fill a memory gap",
      });
      const ctx = { datapackId: datapacks.working as string, agentId: "gap-agent", conversationId };
      await addMemory(mcp, ctx, parsed.data.fact, {
        kind: "gap-fill",
        clientId: client.id,
        source: "gap-panel",
      });
      return selfLearningVerify(mcp, ctx, parsed.data.logId);
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Replay failed." }, { status: 502 });
  }
}
