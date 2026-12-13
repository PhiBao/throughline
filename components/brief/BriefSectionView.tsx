import type { BriefSection } from "@/lib/types";
import { BriefItemView } from "./BriefItemView";

export function BriefSectionView({ section, clientId }: { section: BriefSection; clientId: string }) {
  const run = {
    agentName: section.agentName,
    conversationId: section.conversationId,
    model: section.model,
    tokens: section.tokens,
  };
  return (
    <section className="mt-8" aria-labelledby={`agent-${section.agentId}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
        <h3 id={`agent-${section.agentId}`} className="title">
          {section.agentName}
        </h3>
        <p className="mono text-ink-faint">{section.tokens.input + section.tokens.output} tokens</p>
      </div>
      <p className="small mt-1 text-ink-muted">{section.remit}</p>
      {section.error ? (
        <p className="mt-3 border-l-2 border-clay pl-3 text-[13px] leading-5 text-clay" role="status">
          This agent did not finish: {section.error}
        </p>
      ) : section.items.length ? (
        section.items.map((item) => (
          <BriefItemView key={item.id} item={item} clientId={clientId} run={run} />
        ))
      ) : (
        <p className="mt-3 text-[13px] text-ink-muted">Nothing in memory supported an item here.</p>
      )}
    </section>
  );
}
