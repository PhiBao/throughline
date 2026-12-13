import { SourceChip } from "@/components/system/SourceChip";
import { Tag } from "@/components/system/Tag";
import type { BriefItem } from "@/lib/types";

const kindDot = {
  risk: "event",
  question: "open",
  opportunity: "goal",
  observation: "none",
} as const;

export function BriefItemView({ item }: { item: BriefItem }) {
  return (
    <article className="border-b border-line py-4">
      <div className="flex flex-wrap items-center gap-2">
        <Tag dot={kindDot[item.kind]}>{item.kind}</Tag>
      </div>
      <h4 className="mt-1.5 text-[15px] font-medium leading-6 text-ink">{item.headline}</h4>
      <p className="mt-1 max-w-[66ch] text-[14px] leading-6 text-ink-muted">{item.detail}</p>
      <details className="group mt-2">
        <summary className="small cursor-pointer select-none text-evergreen underline underline-offset-4 marker:content-none hover:text-evergreen-deep">
          Why this?
        </summary>
        <div className="mt-2 border-l border-line pl-4">
          <p className="text-[13px] leading-5 text-ink-muted">{item.reasoning}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {item.memoryIds.map((id) => (
              <SourceChip key={id} id={id} kind="memory" />
            ))}
            {item.documentIds.map((id) => (
              <SourceChip key={id} id={id} kind="document" />
            ))}
            {item.conversationIds.map((id) => (
              <SourceChip key={id} id={id} kind="run" label={`conv_${id.slice(0, 6)}`} />
            ))}
          </div>
        </div>
      </details>
    </article>
  );
}
