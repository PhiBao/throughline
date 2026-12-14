import { z } from "zod";
import { canRead, canWrite } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { detectConflicts } from "@/lib/memory/conflicts";
import { readWorkspace } from "@/lib/memory/read";
import { readState, writeState } from "@/lib/memory/state";
import { withMeko } from "@/lib/meko/transport";
import { addMemory, createConversation } from "@/lib/meko/tools";
import { clientIp, rateLimit } from "@/lib/security/limits";
import type { AuditEntry } from "@/lib/types";
import { randomUUID } from "node:crypto";

export const maxDuration = 45;

const BodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("detect"), clientId: z.string().min(1).max(40) }),
  z.object({
    action: z.literal("resolve"),
    clientId: z.string().min(1).max(40),
    aId: z.string().min(1).max(80),
    bId: z.string().min(1).max(80),
    choice: z.enum(["a", "b", "both"]),
    note: z.string().max(500).optional(),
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
  if (!rateLimit(`conflicts:${clientIp(request)}`, 10, 60_000)) {
    return Response.json({ error: "Too many checks. Wait a minute." }, { status: 429 });
  }

  if (parsed.data.action === "detect") {
    const workspace = await readWorkspace(client.id);
    if (!workspace) return Response.json({ error: "Unknown client." }, { status: 404 });
    const memories = workspace.memories
      .filter((memory) => memory.status !== "retired")
      .map((memory) => ({ id: memory.memoryId, text: memory.text, date: memory.meetingDate }));
    try {
      const result = await detectConflicts(client, memories);
      return Response.json({ conflicts: result.conflicts, tokens: result.usage });
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : "Conflict check failed." },
        { status: 502 },
      );
    }
  }

  if (parsed.data.action !== "resolve") {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const input = parsed.data;
  if (!canWrite(role, "working")) {
    return Response.json({ error: "This view cannot change memory." }, { status: 403 });
  }
  const datapacks = await readWorkspace(client.id).then((workspace) => workspace?.datapacks ?? null);
  if (!datapacks?.working) return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });

  try {
    const result = await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working as string,
        agentId: "conflict-agent",
        title: `${client.name} conflict review`,
        metadata: { kind: "conflict", clientId: client.id },
      });
      const ctx = { datapackId: datapacks.working as string, agentId: "conflict-agent", conversationId };
      const { state, pointerId } = await readState(mcp, ctx, client.id);
      if (!state) throw new Error("no state for this client");
      const a = state.memories.find((memory) => memory.memoryId === input.aId);
      const b = state.memories.find((memory) => memory.memoryId === input.bId);
      if (!a || !b) throw new Error("one of the memories is not in this client's index");

      const keep = input.choice === "a" ? a : input.choice === "b" ? b : null;
      const retire = input.choice === "a" ? b : input.choice === "b" ? a : null;
      if (retire) {
        const entry = state.memories.find((memory) => memory.memoryId === retire.memoryId);
        if (entry) entry.status = "retired";
      }
      const audit: AuditEntry = {
        id: randomUUID(),
        at: new Date().toISOString(),
        actor: role,
        action: retire ? "retired" : "reviewed",
        excerpt: retire ? retire.text.slice(0, 160) : `Kept both: ${a.text.slice(0, 80)} / ${b.text.slice(0, 80)}`,
        destination: retire ? "superseded" : "private",
        targetMemoryId: retire?.memoryId ?? a.memoryId,
      };
      state.audit.push(audit);
      await writeState(mcp, ctx, client.id, state, pointerId);

      const resolution = keep
        ? `Conflict resolved: "${keep.text}" is current; "${retire?.text}" was superseded on ${audit.at.slice(0, 10)}.`
        : `Conflict reviewed and both kept: "${a.text}" and "${b.text}" can both be true.`;
      await addMemory(mcp, ctx, `${resolution}${input.note ? ` Advisor note: ${input.note}` : ""}`, {
        kind: "resolution",
        clientId: client.id,
        keptId: keep?.memoryId ?? null,
        retiredId: retire?.memoryId ?? null,
      });
      return { audit, keptId: keep?.memoryId ?? null, retiredId: retire?.memoryId ?? null };
    });
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Resolution failed." },
      { status: 502 },
    );
  }
}
