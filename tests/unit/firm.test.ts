import { describe, expect, it } from "vitest";
import { identifyingHits } from "../../lib/memory/firm";
import { clients } from "../../lib/data/fixtures";

const maya = clients[0];

describe("firm lesson privacy check", () => {
  it("flags the client's own name tokens", () => {
    expect(identifyingHits("Maya should review her care budget.", maya)).toContain("maya");
    expect(identifyingHits("The Chen household needs care planning.", maya)).toContain("chen");
  });

  it("passes a de-identified lesson", () => {
    expect(
      identifyingHits("When a parent's care costs rise, keep the emergency reserve and revisit the plan.", maya),
    ).toEqual([]);
  });

  it("is case-insensitive and respects word boundaries", () => {
    expect(identifyingHits("MAYA called.", maya)).toContain("maya");
    expect(identifyingHits("The Mayan calendar is unrelated.", maya)).not.toContain("maya");
  });
});
