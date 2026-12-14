"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { Skeleton } from "@/components/system/Skeleton";
import { Tag } from "@/components/system/Tag";

type MemoryRef = { id: string; text: string; date?: string };
type Conflict = { topic: string; question: string; a: MemoryRef; b: MemoryRef };

export function ConflictPanel({ clientId }: { clientId: string }) {
  const [conflicts, setConflicts] = useState<Conflict[] | null>(null);
  const [running, setRunning] = useState<"detect" | "resolve" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<string | null>(null);

  async function detect() {
    setRunning("detect");
    setError(null);
    setOutcome(null);
    try {
      const response = await fetch("/api/conflicts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "detect", clientId }),
      });
      const json = (await response.json()) as { conflicts?: Conflict[]; error?: string };
      if (!response.ok) throw new Error(json.error ?? `Check failed (${response.status}).`);
      setConflicts(json.conflicts ?? []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Check failed.");
    } finally {
      setRunning(null);
    }
  }

  async function resolve(conflict: Conflict, choice: "a" | "b" | "both") {
    setRunning("resolve");
    setError(null);
    try {
      const response = await fetch("/api/conflicts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "resolve", clientId, aId: conflict.a.id, bId: conflict.b.id, choice }),
      });
      const json = (await response.json()) as { retiredId?: string | null; keptId?: string | null; error?: string };
      if (!response.ok) throw new Error(json.error ?? `Resolve failed (${response.status}).`);
      setConflicts((current) => (current ?? []).filter((item) => item !== conflict));
      setOutcome(
        choice === "both"
          ? "Kept both. Recorded in the ledger."
          : `Kept one, retired the other. Recorded in the ledger.`,
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Resolve failed.");
    } finally {
      setRunning(null);
    }
  }

  return (
    <section className="mt-10 border-t border-line pt-4" aria-labelledby="conflict-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="conflict-title" className="micro text-ink-faint">
            Memory conflicts
          </h2>
          <p className="small mt-1 max-w-[70ch] text-ink-muted">
            Two remembered things that cannot both be current. The agent asks; you decide; the
            superseded memory is retired with its history kept.
          </p>
        </div>
        <Button variant="secondary" onClick={detect} disabled={running !== null}>
          {running === "detect" ? "Checking…" : "Check memory"}
        </Button>
      </div>

      {running === "detect" ? (
        <div className="mt-4 max-w-[540px]">
          <Skeleton lines={3} />
        </div>
      ) : null}
      {error ? (
        <div className="mt-4">
          <ErrorState detail={error} />
        </div>
      ) : null}
      {outcome ? (
        <p className="mt-3 border-l-2 border-evergreen pl-3 text-[13px]" role="status">
          {outcome}
        </p>
      ) : null}

      {conflicts ? (
        conflicts.length ? (
          <ul className="mt-4 space-y-6">
            {conflicts.map((conflict) => (
              <li key={`${conflict.a.id}-${conflict.b.id}`} className="border-l-2 border-amber pl-4">
                <Tag dot="signal">{conflict.topic}</Tag>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {(["a", "b"] as const).map((side) => {
                    const memory = conflict[side];
                    return (
                      <div key={side} className="border border-line bg-paper-raised p-3">
                        <p className="mono text-ink-faint">{memory.date ?? "unknown date"}</p>
                        <p className="mt-1 text-[13px] leading-5">{memory.text}</p>
                        <Button
                          variant="secondary"
                          className="mt-3 !px-3 !py-1.5"
                          disabled={running !== null}
                          onClick={() => resolve(conflict, side)}
                        >
                          Keep {side.toUpperCase()}
                        </Button>
                      </div>
                    );
                  })}
                </div>
                <p className="small mt-3 text-ink">
                  <span className="micro mr-2 text-ink-faint">Ask the client</span>
                  {conflict.question}
                </p>
                <button
                  className="small mt-2 text-evergreen underline underline-offset-4 hover:text-evergreen-deep disabled:opacity-50"
                  disabled={running !== null}
                  onClick={() => resolve(conflict, "both")}
                >
                  Both are true - keep both
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[13px] text-ink-muted">No contradictions found in this client memory.</p>
        )
      ) : null}
    </section>
  );
}
