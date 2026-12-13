"use client";

import { Meter } from "@/components/system/Meter";
import { Tag } from "@/components/system/Tag";
import type { Proposal } from "@/lib/types";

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

export function ProposalCard({
  proposal,
  editable = true,
  onTextChange,
  footer,
}: {
  proposal: Proposal;
  editable?: boolean;
  onTextChange?: (text: string) => void;
  footer?: React.ReactNode;
}) {
  return (
    <article className="border-b border-line py-4">
      <div className="flex flex-wrap items-center gap-2">
        <Tag dot={typeDots[proposal.type]}>{proposal.type.replace("_", " ")}</Tag>
        <Meter value={proposal.confidence} label="confidence" />
        <Tag dot={proposal.suggestedVisibility === "share" ? "shared" : "private"}>
          {proposal.suggestedVisibility === "share" ? "suggested share" : "suggested private"}
        </Tag>
      </div>
      {editable ? (
        <textarea
          value={proposal.text}
          onChange={(event) => onTextChange?.(event.target.value)}
          rows={2}
          aria-label="Proposed memory"
          className="mt-2 w-full resize-none border-0 border-b border-dashed border-line bg-transparent p-0 text-[14px] leading-6 text-ink focus:border-evergreen focus:outline-none"
        />
      ) : (
        <p className="mt-2 text-[14px] leading-6">{proposal.text}</p>
      )}
      <p className="small mt-1 max-w-[62ch] italic text-ink-muted">“{proposal.quote}”</p>
      {footer ? <div className="mt-3 flex flex-wrap items-center gap-2">{footer}</div> : null}
    </article>
  );
}
