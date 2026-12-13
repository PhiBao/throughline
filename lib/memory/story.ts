import type { MemoryIndexEntry } from "./state";
import type { Meeting } from "../types";

export type MeetingGroup = { meeting: Meeting; memories: MemoryIndexEntry[] };

export function orderMemories(memories: MemoryIndexEntry[], meetings: Meeting[]): MeetingGroup[] {
  const ordered = [...meetings].sort((a, b) => b.date.localeCompare(a.date));
  return ordered
    .map((meeting) => ({
      meeting,
      memories: memories
        .filter((memory) => memory.meetingId === meeting.id)
        .sort((a, b) => a.memoryId.localeCompare(b.memoryId)),
    }))
    .filter((group) => group.memories.length > 0);
}

export function summarizeMemories(memories: MemoryIndexEntry[]) {
  return {
    total: memories.length,
    signals: memories.filter((memory) => memory.type === "signal").length,
    openLoops: memories.filter((memory) => memory.type === "open_loop").length,
    shared: memories.filter((memory) => memory.status === "shared").length,
    private: memories.filter((memory) => memory.status === "private").length,
  };
}
