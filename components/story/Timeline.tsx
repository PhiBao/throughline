import type { MemoryIndexEntry } from "@/lib/memory/state";
import { orderMemories } from "@/lib/memory/story";
import type { Meeting } from "@/lib/types";
import { MemoryCard } from "./MemoryCard";
import { MeetingNode } from "./MeetingNode";

export function Timeline({
  meetings,
  memories,
}: {
  meetings: Meeting[];
  memories: MemoryIndexEntry[];
}) {
  const groups = orderMemories(memories, meetings);
  return (
    <ol className="thread mt-4 list-none">
      {groups.map(({ meeting, memories: items }) => (
        <li key={meeting.id} className="mb-6">
          <MeetingNode meeting={meeting} />
          <div className="pl-8">
            {items.map((memory) => (
              <MemoryCard key={memory.memoryId} memory={memory} />
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
