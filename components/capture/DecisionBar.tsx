"use client";

import { Button } from "@/components/system/Button";
import type { DecisionAction } from "@/lib/memory/ledger";

export function DecisionBar({
  disabled,
  onDecide,
}: {
  disabled?: boolean;
  onDecide: (action: DecisionAction) => void;
}) {
  return (
    <>
      <Button onClick={() => onDecide("share")} disabled={disabled} className="!px-3 !py-1.5">
        Share with team
      </Button>
      <Button variant="secondary" onClick={() => onDecide("keep")} disabled={disabled} className="!px-3 !py-1.5">
        Keep private
      </Button>
      <button
        onClick={() => onDecide("discard")}
        disabled={disabled}
        className="rounded-[3px] px-2 py-1.5 text-[13px] text-ink-muted underline underline-offset-4 hover:text-clay disabled:opacity-50"
      >
        Discard
      </button>
    </>
  );
}
