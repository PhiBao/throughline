import { describe, expect, it } from "vitest";
import { resolveSources } from "../../lib/memory/resolve";

const memories = [
  { id: "mem-1", text: "Worried about her mother's care costs.", note: "shared" },
  { id: "mem-2", text: "Wants to retire at 60.", note: "private" },
];
const documents = [{ id: "doc-1", name: "planning-standards.md" }];

describe("source resolution", () => {
  it("resolves known memory and document ids", () => {
    const sources = resolveSources({
      memoryIds: ["mem-1"],
      documentIds: ["doc-1"],
      conversationIds: [],
      memories,
      documents,
    });
    expect(sources[0]).toMatchObject({ kind: "memory", text: memories[0].text, note: "shared" });
    expect(sources[1]).toMatchObject({ kind: "document", label: "planning-standards.md" });
  });

  it("marks unknown ids unavailable instead of inventing content", () => {
    const sources = resolveSources({
      memoryIds: ["gone"],
      documentIds: ["gone-doc"],
      conversationIds: [],
      memories,
      documents,
    });
    expect(sources[0].text).toMatch(/unavailable/i);
    expect(sources[1].text).toMatch(/unavailable/i);
  });

  it("keeps conversation ids as run references", () => {
    const sources = resolveSources({
      memoryIds: [],
      documentIds: [],
      conversationIds: ["conv-1"],
      memories,
      documents,
    });
    expect(sources[0]).toMatchObject({ kind: "conversation", id: "conv-1" });
  });
});
