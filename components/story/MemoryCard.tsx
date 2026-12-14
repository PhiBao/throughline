"use client";

import { useState } from "react";
import { Tag } from "@/components/system/Tag";
import type { MemoryIndexEntry } from "@/lib/memory/state";

const typeDots = {
  fact: "none",
  goal: "goal",
  event: "event",
  preference: "none",
  decision: "decision",
  signal: "signal",
  open_loop: "open",
  professional_note: "none",
} as const;

const typeLabels: Record<string, string> = {
  fact: "Fact",
  goal: "Goal",
  event: "Event",
  preference: "Preference",
  decision: "Decision",
  signal: "Signal",
  open_loop: "Open loop",
  professional_note: "Note",
};

export function MemoryCard({ memory }: { memory: MemoryIndexEntry }) {
  const [showSource, setShowSource] = useState(false);
  const isSignal = memory.type === "signal";
  return (
    <div
      className={`relative border-b border-line py-4 pl-6 ${
        isSignal ? "-ml-2 border-l-2 border-l-amber bg-amber-soft/40 pl-5 pr-3" : ""
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Tag dot={typeDots[memory.type] ?? "none"}>{typeLabels[memory.type] ?? memory.type}</Tag>
        {isSignal ? <span className="micro text-amber">Noticed</span> : null}
        <span
          className="mono text-ink-faint"
          title={
            memory.status === "shared"
              ? "In shared client memory"
              : memory.status === "retired"
                ? "Superseded after a conflict review"
                : "Private to the advisor team"
          }
        >
          {memory.status === "shared" ? "○ shared" : memory.status === "retired" ? "× retired" : "● private"}
        </span>
      </div>
      <p className={`mt-2 max-w-[64ch] text-[14px] leading-6 ${memory.status === "retired" ? "text-ink-faint line-through decoration-line-strong" : ""}`}>{memory.text}</p>
      <button
        onClick={() => setShowSource((value) => !value)}
        className="small mt-1 text-evergreen underline underline-offset-4 hover:text-evergreen-deep"
        aria-expanded={showSource}
      >
        {showSource ? "Hide source" : "Source"}
      </button>
      {showSource ? (
        <p className="small mt-1 max-w-[64ch] border-l border-line pl-3 italic text-ink-muted">
          “{memory.quote}”
        </p>
      ) : null}
    </div>
  );
}
