import { z } from "zod";
import { canWrite } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { chatJson } from "@/lib/agents/llm";
import { resolveDatapacks } from "@/lib/memory/read";
import { restListPromotedMemories } from "@/lib/meko/rest";
import { addMessage, addMemory, createConversation, promoteMemories, putArtifact, trackTokens } from "@/lib/meko/tools";
import { withMeko } from "@/lib/meko/transport";
import { clientIp, rateLimit } from "@/lib/security/limits";

export const maxDuration = 45;

const DraftSchema = z.object({
  greeting: z.string().min(5),
  sections: z.array(z.object({ title: z.string().min(3), body: z.string().min(10) })).min(1).max(4),
  questions: z.array(z.string()).max(3),
});

const BodySchema = z.union([
  z.object({ clientId: z.string().min(1).max(40), action: z.literal("draft") }),
  z.object({
    clientId: z.string().min(1).max(40),
    action: z.literal("publish"),
    markdown: z.string().min(20).max(6000),
  }),
]);

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canWrite(role, "shared")) {
    return Response.json({ error: "Only an advisor can prepare or publish a client summary." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!rateLimit(`summary:${clientIp(request)}`, 8, 60_000)) {
    return Response.json({ error: "Too many summaries. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working || !datapacks.shared) {
    return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });
  }

  try {
    if (parsed.data.action === "publish") {
      return await publish(client.id, datapacks.shared, parsed.data.markdown, role);
    }
    return await draft(client.id, datapacks.working, datapacks.shared, client.name);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Summary failed." },
      { status: 502 },
    );
  }
}

async function draft(clientId: string, workingId: string, sharedId: string, clientName: string) {
  return withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: sharedId,
      agentId: "summary-agent",
      title: `${clientName} client summary draft`,
      metadata: { kind: "client-summary", clientId },
    });
    const ctx = { datapackId: sharedId, agentId: "summary-agent", conversationId };

    const shared = await restListPromotedMemories(sharedId);
    const promoted = await restListPromotedMemories(workingId);
    const evidence = [...shared, ...promoted.slice(0, 20)].map((row, index) => ({
      label: `M${index + 1}`,
      id: row.id,
      text: row.data.slice(0, 500),
    }));

    const system = `You draft a short, warm client-facing summary for a financial advisor to review before sending.
Rules:
- Plain language. No jargon, no internal risk scores, no agent names, no confidence numbers.
- Use only the evidence. Do not invent facts or numbers.
- Do not give financial advice or promises. Describe what was discussed and what happens next.
- Return JSON only: {"greeting":string,"sections":[{"title":string,"body":string}],"questions":string[]}.`;
    const user = [
      `Client: ${clientName}.`,
      "Evidence (already approved or client-visible):",
      ...evidence.map((item) => `[${item.label}] ${item.text}`),
      "Draft the summary.",
    ].join("\n");

    const { data, usage } = await chatJson({ system, user, schema: DraftSchema, maxTokens: 900 });
    await addMessage(mcp, ctx, {
      input: `Draft a client summary for ${clientName}.`,
      output: data.greeting,
      reasoning: `Drafted ${data.sections.length} sections from ${evidence.length} shared memories.`,
      plan: ["read shared memory only", "draft for advisor review"],
    });
    await trackTokens(mcp, ctx, {
      name: "client-summary",
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      model: usage.model,
    });
    const markdown = [
      data.greeting,
      "",
      ...data.sections.flatMap((section) => [`## ${section.title}`, section.body, ""]),
      ...(data.questions.length ? ["## Questions for next time", ...data.questions.map((q) => `- ${q}`)] : []),
    ].join("\n");
    return Response.json({ draft: data, markdown, sources: evidence.length });
  });
}

async function publish(clientId: string, sharedId: string, markdown: string, role: string) {
  return withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: sharedId,
      agentId: "summary-agent",
      title: `Publish client summary`,
      metadata: { kind: "client-summary-publish", clientId },
    });
    const ctx = { datapackId: sharedId, agentId: "summary-agent", conversationId };
    const hash = await putArtifact(mcp, ctx, {
      filename: `client-summary-${clientId}-${Date.now()}.md`,
      contentBase64: Buffer.from(markdown).toString("base64"),
      contentType: "text/markdown",
    });
    const ids = await addMemory(mcp, ctx, markdown, {
      kind: "client-summary",
      clientId,
      artifactHash: hash,
      publishedBy: role,
    });
    await promoteMemories(mcp, ctx, ids);
    await addMessage(mcp, ctx, {
      input: `Publish the client summary for ${clientId}.`,
      output: `Published ${markdown.length} characters.`,
      reasoning: "The advisor reviewed and published this summary to the client workspace.",
      plan: [`artifact ${hash.slice(0, 12)}`],
    });
    return Response.json({ published: true, artifactHash: hash });
  });
}
