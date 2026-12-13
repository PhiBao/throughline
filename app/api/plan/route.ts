import { z } from "zod";
import { canRead } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { AGENT_ROLES } from "@/lib/agents/roles";
import { chatJson } from "@/lib/agents/llm";
import { PlanNarrativeSchema } from "@/lib/agents/schemas";
import { projectPlan } from "@/lib/planning/engine";
import { LIFE_EVENTS } from "@/lib/planning/events";
import { resolveDatapacks } from "@/lib/memory/read";
import { putArtifact, createConversation, addMessage, searchMemory, trackTokens } from "@/lib/meko/tools";
import { restListPromotedMemories } from "@/lib/meko/rest";
import { withMeko } from "@/lib/meko/transport";
import { PlanInputsSchema } from "@/lib/schemas";
import { emptyState, readState, writeState } from "@/lib/memory/state";
import { clientIp, rateLimit } from "@/lib/security/limits";

export const maxDuration = 45;

const BodySchema = z.object({
  clientId: z.string().min(1).max(40),
  inputs: PlanInputsSchema,
  scenarioId: z.string().max(40).nullable(),
});

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canRead(role, "working")) {
    return Response.json({ error: "This view cannot read working memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid plan inputs." }, { status: 400 });
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!rateLimit(`plan:${clientIp(request)}`, 10, 60_000)) {
    return Response.json({ error: "Too many explanations. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) return Response.json({ error: "The datapacks are not seeded." }, { status: 503 });

  const projection = projectPlan(parsed.data.inputs, { startYear: new Date().getFullYear() });
  const base = projectPlan(client.plan, { startYear: new Date().getFullYear() });
  const event = LIFE_EVENTS.find((item) => item.id === parsed.data.scenarioId);

  try {
    const output = await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working as string,
        agentId: "plan-agent",
        title: `${client.name} plan explanation`,
        metadata: { kind: "plan", clientId: client.id, scenarioId: parsed.data.scenarioId ?? "base" },
      });
      const ctx = { datapackId: datapacks.working as string, agentId: "plan-agent", conversationId };

      const evidence = [] as { label: string; id: string; kind: string; text: string }[];
      const promoted = await restListPromotedMemories(datapacks.working as string);
      for (const row of promoted.slice(0, 20)) {
        evidence.push({ label: `M${evidence.length + 1}`, id: row.id, kind: "memory", text: row.data.slice(0, 500) });
      }
      const role = AGENT_ROLES.find((item) => item.id === "planning-agent")!;
      for (const query of role.queries(client)) {
        for (const row of await searchMemory(mcp, ctx, query, 3)) {
          if (evidence.some((item) => item.id === row.id)) continue;
          evidence.push({ label: `M${evidence.length + 1}`, id: row.id, kind: "memory", text: row.memory.slice(0, 500) });
        }
      }

      const system = `You explain a financial projection to an advisor. The numbers come from a deterministic engine and are final: never compute, change, round or invent a number. Use only the figures given and the evidence. Cite evidence labels like [M1] in sourceIds. If the evidence does not explain something, say so. Be brief: the explanation is at most 3 sentences and 600 characters; at most 3 tradeoffs, each under 160 characters. Return JSON only: {"headline":string,"explanation":string,"tradeoffs":string[],"sourceIds":string[]}.`;
      const user = [
        `Client: ${client.name}, age ${client.plan.currentAge}.`,
        `Scenario: ${event ? event.label + " - " + event.detail : "current plan"}.`,
        `Inputs: retire at ${parsed.data.inputs.retireAge}, return ${(parsed.data.inputs.assumptionReturn * 100).toFixed(1)}%, inflation ${(parsed.data.inputs.assumptionInflation * 100).toFixed(1)}%, retirement expenses ${parsed.data.inputs.retirementExpenses}.`,
        `Engine result: funded ratio ${projection.fundedRatio}, first shortfall year ${projection.firstShortfallYear ?? "none"}, assets at retirement ${projection.retirementAssets}, required assets ${projection.requiredAssets}, base funded ratio ${base.fundedRatio}.`,
        "Evidence:",
        ...evidence.map((item) => `[${item.label}] ${item.kind}: ${item.text}`),
        "Explain what this projection means and the tradeoff. Do not add numbers that are not above.",
      ].join("\n");

      const { data, usage } = await chatJson({
        system,
        user,
        schema: PlanNarrativeSchema,
        maxTokens: 900,
      });
      const byLabel = new Map(evidence.map((item) => [item.label, item]));
      const validIds = data.sourceIds.filter((label) => byLabel.has(label));
      const sources = validIds.map((label) => byLabel.get(label)!);

      const artifactHash = await putArtifact(mcp, ctx, {
        filename: `plan-${client.id}-${Date.now()}.json`,
        contentBase64: Buffer.from(
          JSON.stringify(
            {
              inputs: parsed.data.inputs,
              scenarioId: parsed.data.scenarioId,
              projection: {
                fundedRatio: projection.fundedRatio,
                firstShortfallYear: projection.firstShortfallYear,
                retirementAssets: projection.retirementAssets,
                requiredAssets: projection.requiredAssets,
              },
              narrative: data,
              sources,
              at: new Date().toISOString(),
            },
            null,
            2,
          ),
        ).toString("base64"),
        contentType: "application/json",
      });

      const { state, pointerId } = await readState(mcp, ctx, client.id);
      const current = state ?? emptyState(client.id);
      current.plans = [...(current.plans ?? []), { id: `${Date.now()}`, artifactHash, at: new Date().toISOString() }];
      await writeState(mcp, ctx, client.id, current, pointerId);

      await addMessage(mcp, ctx, {
        input: `Explain the plan projection for ${client.name} (${event?.label ?? "current plan"}).`,
        output: data.headline,
        reasoning: data.explanation,
        plan: [`funded ratio ${projection.fundedRatio}`, `${evidence.length} evidence items`],
      });
      await trackTokens(mcp, ctx, {
        name: "plan-explanation",
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        model: usage.model,
      });
      return { narrative: data, sources, artifactHash };
    });
    return Response.json(output);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Plan explanation failed." },
      { status: 502 },
    );
  }
}
