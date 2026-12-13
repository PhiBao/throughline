import { describe, expect, it } from "vitest";
import { orderMemories, summarizeMemories } from "../../lib/memory/story";
import type { MemoryIndexEntry } from "../../lib/memory/state";
import { clients } from "../../lib/data/fixtures";

const maya = clients[0];

function entry(meetingId: string, id: string, type: MemoryIndexEntry["type"] = "fact", status: "shared" | "private" = "shared"): MemoryIndexEntry {
  return { memoryId: id, text: `text ${id}`, type, meetingId, meetingDate: "2026-01-01", quote: "q", status };
}

describe("story grouping", () => {
  it("groups memories under their meeting, newest meeting first", () => {
    const meetings = maya.meetings;
    const memories = [
      entry(meetings[0].id, "m-1"),
      entry(meetings[2].id, "m-3"),
      entry(meetings[0].id, "m-2"),
    ];
    const groups = orderMemories(memories, meetings);
    expect(groups[0].meeting.id).toBe(meetings[2].id);
    expect(groups.map((group) => group.memories.length)).toEqual([1, 2]);
  });

  it("drops meetings with no memories", () => {
    const groups = orderMemories([entry(maya.meetings[0].id, "m-1")], maya.meetings);
    expect(groups).toHaveLength(1);
  });

  it("summarises counts by type and visibility", () => {
    const summary = summarizeMemories([
      entry("x", "1", "signal"),
      entry("x", "2", "open_loop"),
      entry("x", "3", "fact", "private"),
    ]);
    expect(summary).toMatchObject({ total: 3, signals: 1, openLoops: 1, shared: 2, private: 1 });
  });
});
