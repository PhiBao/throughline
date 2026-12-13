"use client";

import { useState } from "react";
import { Tag } from "@/components/system/Tag";
import type { BriefItem } from "@/lib/types";
import { ExplainDrawer, type RunInfo } from "./ExplainDrawer";

const kindDot = {
  risk: "event",
  question: "open",
  opportunity: "goal",
  observation: "none",
} as const;

export function BriefItemView({
  item,
  clientId,
  run,
}: {
  item: BriefItem;
  clientId: string;
  run?: RunInfo;
}) {
  const [open, setOpen] = useState(false);
  return (
    <article className="border-b border-line py-4">
      <div className="flex flex-wrap items-center gap-2">
        <Tag dot={kindDot[item.kind]}>{item.kind}</Tag>
      </div>
      <h4 className="mt-1.5 text-[15px] font-medium leading-6 text-ink">{item.headline}</h4>
      <p className="mt-1 max-w-[66ch] text-[14px] leading-6 text-ink-muted">{item.detail}</p>
      <button
        onClick={() => setOpen(true)}
        className="small mt-2 text-evergreen underline underline-offset-4 hover:text-evergreen-deep"
      >
        Why this?
      </button>
      <ExplainDrawer open={open} onClose={() => setOpen(false)} clientId={clientId} item={item} run={run} />
    </article>
  );
}
