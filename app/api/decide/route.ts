import { z } from "zod";
import { canWrite } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { resolveDatapacks } from "@/lib/memory/read";
import { applyDecision } from "@/lib/memory/ledger";
import { restDescribeDatapack } from "@/lib/meko/rest";
import { withMeko } from "@/lib/meko/transport";
import { createConversation } from "@/lib/meko/tools";
import { clientIp, rateLimit } from "@/lib/security/limits";
import { clientById } from "@/lib/data/fixtures";

export const maxDuration = 30;

const BodySchema = z.object({
  clientId: z.string().min(1).max(40),
  proposalId: z.string().min(1).max(80),
  action: z.enum(["share", "keep", "discard"]),
  text: z.string().min(1).max(2000),
});

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canWrite(role, "working")) {
    return Response.json({ error: "This view cannot change memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (parsed.data.action === "share" && !canWrite(role, "shared")) {
    return Response.json({ error: "Only an advisor can promote memory to the shared layer." }, { status: 403 });
  }
  if (!rateLimit(`decide:${clientIp(request)}`, 30, 60_000)) {
    return Response.json({ error: "Too many decisions. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });

  try {
    const result = await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working as string,
        agentId: "decision-agent",
        title: `${client.name} decision - ${parsed.data.action}`,
        metadata: { kind: "decision", clientId: client.id },
      });
      const ctx = { datapackId: datapacks.working as string, agentId: "decision-agent", conversationId };
      return applyDecision(mcp, ctx, client.id, {
        proposalId: parsed.data.proposalId,
        action: parsed.data.action,
        text: parsed.data.text,
        actor: role,
      });
    });
    const counts = await restDescribeDatapack(datapacks.working);
    return Response.json({
      audit: result.audit,
      counts: {
        collective: counts.collective_memory_count,
        private: counts.memory_count,
        knowledge: counts.knowledge_count,
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Decision failed." },
      { status: 502 },
    );
  }
}
