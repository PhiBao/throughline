import { describe, expect, it } from "vitest";
import { visibleSummaries } from "../../lib/memory/clientView";

describe("client view", () => {
  it("keeps substantive summaries and drops short operational pointers", () => {
    const items = [
      { id: "a", text: "Short pointer" },
      { id: "b", text: "A full client summary that explains what we worked on and what happens next in plain language." },
    ];
    expect(visibleSummaries(items).map((item) => item.id)).toEqual(["b"]);
  });
});
