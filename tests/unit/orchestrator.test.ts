import { describe, expect, it } from "vitest";
import { buildItems, type Evidence } from "../../lib/agents/orchestrator";

const evidence: Evidence[] = [
  { label: "M1", kind: "memory", refId: "mem-1", text: "Worried about care costs.", note: "shared memory" },
  { label: "M2", kind: "memory", refId: "mem-2", text: "Wants to retire at 60.", note: "private memory" },
  { label: "D1", kind: "document", refId: "doc-1", text: "Planning standard.", note: "knowledge base" },
  { label: "C1", kind: "conversation", refId: "conv-1", text: "Past call.", note: "past conversation" },
];

function output(sourceIds: string[]) {
  return {
    items: [
      {
        headline: "A headline",
        detail: "Some detail long enough.",
        kind: "risk" as const,
        sourceIds,
        reasoning: "Because the evidence says so.",
      },
    ],
  };
}

describe("brief citation validation", () => {
  it("keeps only labels that exist in the retrieved evidence", () => {
    const items = buildItems(output(["M1", "M9", "D1"]), evidence);
    expect(items).toHaveLength(1);
    expect(items[0].memoryIds).toEqual(["mem-1"]);
    expect(items[0].documentIds).toEqual(["doc-1"]);
  });

  it("drops an item whose citations are all hallucinated", () => {
    expect(buildItems(output(["M9", "D7"]), evidence)).toHaveLength(0);
  });

  it("routes conversation citations to conversation ids", () => {
    const items = buildItems(output(["C1"]), evidence);
    expect(items[0].conversationIds).toEqual(["conv-1"]);
    expect(items[0].memoryIds).toEqual([]);
  });

  it("de-duplicates repeated references", () => {
    const items = buildItems(output(["M1", "M1"]), evidence);
    expect(items[0].memoryIds).toEqual(["mem-1"]);
  });
});
