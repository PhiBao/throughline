"use client";

import { useEffect, useState } from "react";
import { Drawer } from "@/components/system/Drawer";
import { ErrorState } from "@/components/system/ErrorState";
import { Skeleton } from "@/components/system/Skeleton";
import { SourceChip } from "@/components/system/SourceChip";
import type { ResolvedSource } from "@/lib/memory/resolve";
import type { BriefItem } from "@/lib/types";

export type RunInfo = { agentName: string; conversationId?: string; model?: string; tokens?: { input: number; output: number } };

export function ExplainDrawer({
  open,
  onClose,
  clientId,
  item,
  run,
}: {
  open: boolean;
  onClose: () => void;
  clientId: string;
  item: BriefItem | null;
  run?: RunInfo;
}) {
  const [state, setState] = useState<{ key: string; sources?: ResolvedSource[]; error?: string } | null>(null);

  useEffect(() => {
    if (!open || !item) return;
    let cancelled = false;
    const key = item.id;
    fetch("/api/explain", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        clientId,
        memoryIds: item.memoryIds,
        documentIds: item.documentIds,
        conversationIds: item.conversationIds,
      }),
    })
      .then(async (response) => {
        const json = (await response.json()) as { sources?: ResolvedSource[]; error?: string };
        if (!response.ok) throw new Error(json.error ?? `Explain failed (${response.status})`);
        return json.sources ?? [];
      })
      .then((sources) => {
        if (!cancelled) setState({ key, sources });
      })
      .catch((caught: unknown) => {
        if (!cancelled) setState({ key, error: caught instanceof Error ? caught.message : "Explain failed." });
      });
    return () => {
      cancelled = true;
    };
  }, [open, item, clientId]);

  const current = item && state?.key === item.id ? state : null;
  const sources = current?.sources ?? null;
  const error = current?.error ?? null;

  return (
    <Drawer open={open} onClose={onClose} title={item?.headline ?? "Why this?"}>
      {item ? (
        <div className="space-y-6">
          <section>
            <h3 className="micro text-ink-faint">Reasoning</h3>
            <p className="mt-2 text-[14px] leading-6 text-ink">{item.reasoning}</p>
          </section>
          <section>
            <h3 className="micro text-ink-faint">What it remembered</h3>
            {error ? (
              <div className="mt-2">
                <ErrorState detail={error} />
              </div>
            ) : sources === null ? (
              <div className="mt-2">
                <Skeleton lines={4} />
              </div>
            ) : sources.length ? (
              <ul className="mt-2 space-y-3">
                {sources.map((source) => (
                  <li key={`${source.kind}-${source.id}`} className="border-l border-line pl-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <SourceChip id={source.id} kind={source.kind === "memory" ? "memory" : source.kind === "document" ? "document" : "run"} />
                      <span className="micro text-ink-faint">
                        {source.kind}
                        {source.note ? ` · ${source.note}` : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-5 text-ink-muted">{source.text}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-ink-muted">No sources were cited.</p>
            )}
          </section>
          {run ? (
            <section>
              <h3 className="micro text-ink-faint">Run</h3>
              <dl className="mono mt-2 space-y-1 text-ink-muted">
                <div className="flex justify-between gap-4">
                  <dt>agent</dt>
                  <dd>{run.agentName}</dd>
                </div>
                {run.model ? (
                  <div className="flex justify-between gap-4">
                    <dt>model</dt>
                    <dd className="truncate">{run.model}</dd>
                  </div>
                ) : null}
                {run.tokens ? (
                  <div className="flex justify-between gap-4">
                    <dt>tokens</dt>
                    <dd>
                      {run.tokens.input} in · {run.tokens.output} out
                    </dd>
                  </div>
                ) : null}
                {run.conversationId ? (
                  <div className="flex justify-between gap-4">
                    <dt>conversation</dt>
                    <dd className="truncate" title={run.conversationId}>
                      {run.conversationId.slice(0, 12)}…
                    </dd>
                  </div>
                ) : null}
              </dl>
            </section>
          ) : null}
          <p className="small border-t border-line pt-3 text-ink-faint">
            Every claim above is stored in Meko: the sources resolve to the datapack, and the run is a
            Meko conversation.
          </p>
        </div>
      ) : null}
    </Drawer>
  );
}
