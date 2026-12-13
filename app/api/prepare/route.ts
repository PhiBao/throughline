import { z } from "zod";
import { canRead } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { runBrief, type BriefEvent } from "@/lib/agents/orchestrator";
import { loadLatestBrief, persistBrief } from "@/lib/memory/briefs";
import { resolveDatapacks } from "@/lib/memory/read";
import { clientById } from "@/lib/data/fixtures";
import { clientIp, rateLimit } from "@/lib/security/limits";

export const maxDuration = 60;

const BodySchema = z.object({ clientId: z.string().min(1).max(40) });

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canRead(role, "working")) {
    return Response.json({ error: "This view cannot read working memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!rateLimit(`prepare:${clientIp(request)}`, 6, 60_000)) {
    return Response.json({ error: "Too many runs. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) {
    return Response.json({ error: "The demo datapacks are not seeded yet." }, { status: 503 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: BriefEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        if (process.env.DEMO_REPLAY === "1") {
          const cached = await loadLatestBrief(client.id);
          if (cached) {
            for (const section of cached.sections) {
              send({ type: "agent_start", agentId: section.agentId, agentName: section.agentName });
              send({ type: "agent_done", agentId: section.agentId, section });
            }
            send({ type: "done", brief: cached });
            return;
          }
        }
        const brief = await runBrief({ client, datapacks, role, onEvent: send });
        await persistBrief(client.id, brief);
        send({ type: "done", brief });
      } catch (error) {
        send({ type: "error", message: error instanceof Error ? error.message : "The brief failed." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
