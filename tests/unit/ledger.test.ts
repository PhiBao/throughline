import { describe, expect, it } from "vitest";
import { nextStateAfterDecision } from "../../lib/memory/ledger";
import { emptyState } from "../../lib/memory/state";
import type { Proposal } from "../../lib/types";

function proposal(id: string, memoryId: string): Proposal {
  return {
    id,
    text: `Proposal ${id}`,
    type: "fact",
    quote: "a quote",
    confidence: 2,
    suggestedVisibility: "share",
    memoryId,
  };
}

const base = { ...emptyState("maya"), proposals: [proposal("p1", "mem-1"), proposal("p2", "mem-2")] };

describe("decision ledger", () => {
  it("removes the proposal and records a share in collective memory", () => {
    const { state, audit } = nextStateAfterDecision(base, {
      proposalId: "p1",
      action: "share",
      text: "Edited text",
      actor: "advisor",
      at: "2026-12-13T20:00:00Z",
    });
    expect(state.proposals.map((item) => item.id)).toEqual(["p2"]);
    expect(audit).toMatchObject({
      action: "shared",
      destination: "collective memory",
      targetMemoryId: "mem-1",
      excerpt: "Edited text",
      actor: "advisor",
      at: "2026-12-13T20:00:00Z",
    });
    expect(state.audit).toHaveLength(1);
    expect(state.memories.find((item) => item.memoryId === "mem-1")).toMatchObject({ text: "Edited text", status: "shared" });
  });

  it("records a keep as private", () => {
    const { audit } = nextStateAfterDecision(base, { proposalId: "p2", action: "keep", text: "t", actor: "advisor" });
    expect(audit).toMatchObject({ action: "kept", destination: "private" });
  });

  it("records a discard as deleted", () => {
    const { audit } = nextStateAfterDecision(base, { proposalId: "p2", action: "discard", text: "t", actor: "advisor" });
    expect(audit).toMatchObject({ action: "discarded", destination: "deleted" });
  });

  it("refuses an unknown proposal", () => {
    expect(() =>
      nextStateAfterDecision(base, { proposalId: "nope", action: "keep", text: "t", actor: "advisor" }),
    ).toThrow(/not found/);
  });
});
