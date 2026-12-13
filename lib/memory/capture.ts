import { randomUUID } from "node:crypto";
import type { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import type { Client, Proposal } from "../types";
import { addMessage, addMemory, createConversation, trackTokens, type MekoContext } from "../meko/tools";
import { emptyState, readState, writeState } from "./state";
import { extractProposals } from "./extract";

export type CaptureResult = {
  proposals: Proposal[];
  dropped: number;
  meetingId: string;
  conversationId: string;
};

export async function captureNotes(
  mcp: McpClient,
  client: Client,
  notes: string,
  datapackId: string,
): Promise<CaptureResult> {
  const conversationId = await createConversation(mcp, {
    datapackId,
    agentId: "capture-agent",
    title: `${client.name} capture - ${new Date().toISOString().slice(0, 10)}`,
    metadata: { kind: "capture", clientId: client.id },
  });
  const ctx: MekoContext = { datapackId, agentId: "capture-agent", conversationId };

  const extraction = await extractProposals(client, notes);
  const meetingId = `capture-${new Date().toISOString().slice(0, 10)}-${randomUUID().slice(0, 6)}`;

  const proposals: Proposal[] = [];
  for (const item of extraction.valid) {
    const ids = await addMemory(mcp, ctx, item.text, {
      kind: "proposal",
      status: "pending",
      clientId: client.id,
      meetingId,
      type: item.type,
      quote: item.quote,
      confidence: item.confidence,
      suggestedVisibility: item.suggestedVisibility,
    });
    proposals.push({
      id: randomUUID(),
      text: item.text,
      type: item.type,
      quote: item.quote,
      confidence: item.confidence,
      suggestedVisibility: item.suggestedVisibility,
      memoryId: ids[0],
      meetingId,
    });
  }

  const { state, pointerId } = await readState(mcp, ctx, client.id);
  const current = state ?? emptyState(client.id);
  current.proposals.push(...proposals);
  await writeState(mcp, ctx, client.id, current, pointerId);

  await addMessage(mcp, ctx, {
    input: `Capture meeting notes for ${client.name} (${notes.length} characters).`,
    output: JSON.stringify({ extracted: proposals.length, dropped: extraction.dropped }),
    reasoning: `Extracted ${proposals.length} memories from the notes and dropped ${extraction.dropped} that were not supported by an exact quote. Nothing is shared until the advisor decides.`,
    plan: ["validate every quote against the notes", "store proposals as private memories"],
  });
  await trackTokens(mcp, ctx, {
    name: "capture",
    inputTokens: extraction.usage.inputTokens,
    outputTokens: extraction.usage.outputTokens,
    model: extraction.usage.model,
  });

  return { proposals, dropped: extraction.dropped, meetingId, conversationId };
}
