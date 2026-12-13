import { describe, expect, it } from "vitest";
import { validateExtraction } from "../../lib/memory/extract";
import type { ExtractionOutput } from "../../lib/agents/schemas";

const notes =
  "Maya called after her mother's hospital stay. Wei-Lin needs a higher level of care; assisted living is quoted at $7,200/month. Maya wants to retire at 60 and keeps saying she can handle the money if she knows what she is choosing.";

function output(items: ExtractionOutput["items"]): ExtractionOutput {
  return { items };
}

describe("extraction validation", () => {
  it("keeps memories whose quote is an exact (whitespace-normalised) substring", () => {
    const { valid, dropped } = validateExtraction(
      output([
        {
          text: "Assisted living is quoted at $7,200/month.",
          type: "fact",
          quote: "assisted  living is quoted at $7,200/month",
          confidence: 0.9,
          suggestedVisibility: "share",
        },
      ]),
      notes,
    );
    expect(valid).toHaveLength(1);
    expect(dropped).toBe(0);
  });

  it("drops a hallucinated quote", () => {
    const { valid, dropped } = validateExtraction(
      output([
        {
          text: "Wei-Lin has dementia.",
          type: "fact",
          quote: "Wei-Lin has dementia",
          confidence: 0.8,
          suggestedVisibility: "keep",
        },
      ]),
      notes,
    );
    expect(valid).toHaveLength(0);
    expect(dropped).toBe(1);
  });

  it("drops duplicates and maps confidence to the 1-3 meter", () => {
    const base = { type: "goal" as const, quote: "retire at 60", suggestedVisibility: "share" as const };
    const { valid, dropped } = validateExtraction(
      output([
        { ...base, text: "Wants to retire at 60.", confidence: 0.95 },
        { ...base, text: "Wants to retire at 60.", confidence: 0.95 },
        { ...base, text: "Wants to retire early.", confidence: 0.2 },
      ]),
      notes,
    );
    expect(valid.map((item) => item.confidence)).toEqual([3, 1]);
    expect(dropped).toBe(1);
  });
});
