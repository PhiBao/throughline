import { SourceChip } from "@/components/system/SourceChip";
import type { BriefRecord } from "@/lib/memory/state";

export function RunTraceList({ runs }: { runs: BriefRecord[] }) {
  if (!runs.length) {
    return <p className="mt-3 text-[13px] text-ink-muted">No agent runs recorded yet.</p>;
  }
  return (
    <ol className="mt-3">
      {runs
        .slice()
        .sort((a, b) => b.preparedAt.localeCompare(a.preparedAt))
        .map((run) => (
          <li key={run.id} className="flex flex-wrap items-baseline gap-3 border-b border-line py-2">
            <span className="mono text-ink-faint">
              {new Date(run.preparedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
            </span>
            <span className="text-[13px]">Brief run</span>
            <SourceChip id={run.artifactHash} kind="artifact" />
          </li>
        ))}
    </ol>
  );
}
