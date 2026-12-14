import { describe, expect, it } from "vitest";
import { validateConflicts, type ConflictOutput, type MemoryRef } from "../../lib/memory/conflicts";

const memories: MemoryRef[] = [
  { id: "m1", text: "Wants to retire at 62.", date: "2026-02-11" },
  { id: "m2", text: "Considering retiring at 60 and consulting.", date: "2026-06-03" },
  { id: "m3", text: "Has two children.", date: "2026-02-11" },
];

function output(conflicts: ConflictOutput["conflicts"]): ConflictOutput {
  return { conflicts };
}

const base = { why: "One says 62, the other 60.", question: "Which retirement age is current?" };

describe("conflict validation", () => {
  it("keeps a real conflict between two known memories", () => {
    const valid = validateConflicts(
      output([{ ...base, topic: "Retirement age", aId: "m1", bId: "m2" }]),
      memories,
    );
    expect(valid).toHaveLength(1);
    expect(valid[0].a.text).toContain("62");
    expect(valid[0].b.text).toContain("60");
  });

  it("drops invented ids", () => {
    expect(
      validateConflicts(output([{ ...base, topic: "X", aId: "m1", bId: "nope" }]), memories),
    ).toHaveLength(0);
  });

  it("drops a memory paired with itself", () => {
    expect(
      validateConflicts(output([{ ...base, topic: "X", aId: "m1", bId: "m1" }]), memories),
    ).toHaveLength(0);
  });

  it("keeps only one entry per unordered pair", () => {
    const valid = validateConflicts(
      output([
        { ...base, topic: "A", aId: "m1", bId: "m2" },
        { ...base, topic: "B", aId: "m2", bId: "m1" },
      ]),
      memories,
    );
    expect(valid).toHaveLength(1);
  });
});
