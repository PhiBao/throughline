import { randomUUID } from "node:crypto";
import type { Client as McpClient } from "@modelcontextprotocol/sdk/client/index.js";
import type { AuditEntry, Proposal, Role } from "../types";
import { addMessage, deleteMemory, promoteMemories, updateMemory, type MekoContext } from "../meko/tools";
import { readState, writeState, type StateArtifact } from "./state";

export type DecisionAction = "share" | "keep" | "discard";

export type DecisionInput = {
  proposalId: string;
  action: DecisionAction;
  text: string;
  actor: Role;
  at?: string;
};

const destination: Record<DecisionAction, AuditEntry["destination"]> = {
  share: "collective memory",
  keep: "private",
  discard: "deleted",
};

/** Pure: computes the next state and the audit entry for a decision. */
export function nextStateAfterDecision(
  state: StateArtifact,
  input: DecisionInput,
): { state: StateArtifact; audit: AuditEntry; proposal: Proposal } {
  const proposal = state.proposals.find((item) => item.id === input.proposalId);
  if (!proposal) throw new Error("proposal not found");
  const at = input.at ?? new Date().toISOString();
  const audit: AuditEntry = {
    id: randomUUID(),
    at,
    actor: input.actor,
    action: input.action === "share" ? "shared" : input.action === "keep" ? "kept" : "discarded",
    excerpt: input.text.slice(0, 160),
    destination: destination[input.action],
    targetMemoryId: proposal.memoryId ?? "",
  };
  const indexed =
    input.action === "discard" || !proposal.memoryId
      ? []
      : [
          {
            memoryId: proposal.memoryId,
            text: input.text,
            type: proposal.type,
            meetingId: proposal.meetingId ?? "capture",
            meetingDate: at.slice(0, 10),
            quote: proposal.quote,
            status: (input.action === "share" ? "shared" : "private") as "shared" | "private",
          },
        ];
  return {
    state: {
      ...state,
      proposals: state.proposals.filter((item) => item.id !== input.proposalId),
      memories: [...state.memories.filter((item) => item.memoryId !== proposal.memoryId), ...indexed],
      audit: [...state.audit, audit],
      updatedAt: at,
    },
    audit,
    proposal,
  };
}

export async function applyDecision(
  mcp: McpClient,
  ctx: MekoContext,
  clientId: string,
  input: DecisionInput,
): Promise<{ audit: AuditEntry; proposal: Proposal }> {
  const { state, pointerId } = await readState(mcp, ctx, clientId);
  if (!state) throw new Error("no state for this client");
  const next = nextStateAfterDecision(state, input);
  const memoryId = next.proposal.memoryId;
  if (!memoryId) throw new Error("proposal has no memory");

  if (input.action === "share") {
    await updateMemory(mcp, ctx, memoryId, input.text);
    await promoteMemories(mcp, ctx, [memoryId]);
  } else if (input.action === "keep") {
    await updateMemory(mcp, ctx, memoryId, input.text);
  } else {
    await deleteMemory(mcp, ctx, memoryId);
  }

  await writeState(mcp, ctx, clientId, next.state, pointerId);
  await addMessage(mcp, ctx, {
    input: `Advisor decision on proposal ${input.proposalId}: ${input.action}`,
    output: next.audit.excerpt,
    reasoning: `The advisor chose to ${input.action} the memory "${input.text.slice(0, 120)}". Destination: ${next.audit.destination}.`,
    plan: [`${input.action} memory ${memoryId}`],
  });
  return { audit: next.audit, proposal: next.proposal };
}
