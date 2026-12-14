import { describe, expect, it } from "vitest";
import { assembleEvidence, buildItems, type Evidence } from "../../lib/agents/orchestrator";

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

describe("firm knowledge evidence", () => {
  it("adds firm chunks as citable document evidence", () => {
    const evidence = assembleEvidence({
      promoted: [],
      memories: [],
      documents: [],
      firmChunks: [{ refId: "firm-doc-1", text: "Client summaries require advisor approval.", kind: "document" }],
      conversationHits: [],
    });
    expect(evidence).toHaveLength(1);
    expect(evidence[0]).toMatchObject({ kind: "document", refId: "firm-doc-1", note: "firm knowledge" });
    const items = buildItems(output(["D1"]), evidence);
    expect(items[0].documentIds).toEqual(["firm-doc-1"]);
  });

  it("de-duplicates the same chunk retrieved twice", () => {
    const chunk = { documentId: "firm-doc-1", text: "Same text" };
    const firmChunk = { refId: "firm-doc-1", text: "Same text", kind: "document" as const };
    const evidence = assembleEvidence({
      promoted: [],
      memories: [],
      documents: [chunk],
      firmChunks: [firmChunk],
      conversationHits: [],
    });
    expect(evidence).toHaveLength(1);
  });
});

describe("firm lessons", () => {
  it("makes a promoted firm lesson citable as memory evidence", () => {
    const evidence = assembleEvidence({
      promoted: [],
      memories: [],
      documents: [],
      firmChunks: [{ refId: "firm-mem-1", text: "Build a layered reserve for care costs.", kind: "memory" }],
      conversationHits: [],
    });
    expect(evidence[0]).toMatchObject({ kind: "memory", refId: "firm-mem-1", note: "firm lesson" });
    const items = buildItems(output(["M1"]), evidence);
    expect(items[0].memoryIds).toEqual(["firm-mem-1"]);
  });
});
