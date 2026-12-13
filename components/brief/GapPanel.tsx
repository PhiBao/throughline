"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { Skeleton } from "@/components/system/Skeleton";

type Example = { log_id: string; label: string; detail: string; count: number };
type GapData = {
  quality: { pct: number; searches: number; high: number };
  todo: { id: string; title: string; why: string; searches: number; examples: Example[] } | null;
};
type Verify = {
  outcome?: string;
  before?: { band: string; best_score: number };
  after?: { band: string; best_score: number };
  error?: string;
};

export function GapPanel({ clientId }: { clientId: string }) {
  const [data, setData] = useState<GapData | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [fact, setFact] = useState("");
  const [verify, setVerify] = useState<Verify | null>(null);
  const [loading, setLoading] = useState<"check" | "fill" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    setLoading("check");
    setError(null);
    try {
      const response = await fetch(`/api/gaps?clientId=${encodeURIComponent(clientId)}`);
      const json = (await response.json()) as GapData & { error?: string };
      if (!response.ok) throw new Error(json.error ?? `Check failed (${response.status}).`);
      setData(json);
      setSelected(json.todo?.examples?.[0]?.log_id ?? null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Check failed.");
    } finally {
      setLoading(null);
    }
  }

  async function fill() {
    if (!selected) return;
    setLoading("fill");
    setError(null);
    setVerify(null);
    try {
      const response = await fetch("/api/gaps", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId, logId: selected, fact }),
      });
      const json = (await response.json()) as Verify;
      if (!response.ok) throw new Error(json.error ?? `Replay failed (${response.status}).`);
      setVerify(json);
      setFact("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Replay failed.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <section className="mt-10 border-t border-line pt-4" aria-labelledby="gap-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="gap-title" className="micro text-ink-faint">
            Memory gaps
          </h2>
          <p className="small mt-1 text-ink-muted">
            Meko grades every search. A weak search is a concrete list of missing context, and a replay
            shows whether adding it helped.
          </p>
        </div>
        <Button variant="secondary" onClick={check} disabled={loading !== null}>
          {loading === "check" ? "Checking…" : "Check memory gaps"}
        </Button>
      </div>

      {loading === "check" ? (
        <div className="mt-4 max-w-[540px]">
          <Skeleton lines={3} />
        </div>
      ) : null}
      {error ? (
        <div className="mt-4">
          <ErrorState detail={error} />
        </div>
      ) : null}

      {data ? (
        <div className="mt-4">
          <p className="mono text-ink-faint">
            {data.quality.pct}% of {data.quality.searches} recent searches reached a high match
          </p>
          {data.todo ? (
            <>
              <p className="mt-2 max-w-[70ch] text-[13px] leading-5 text-ink-muted">{data.todo.why}</p>
              <ul className="mt-3 space-y-1">
                {data.todo.examples.map((example) => (
                  <li key={example.log_id}>
                    <label className="flex cursor-pointer items-start gap-2 border-l-2 border-transparent py-1 pl-2 hover:border-line-strong">
                      <input
                        type="radio"
                        name="gap"
                        checked={selected === example.log_id}
                        onChange={() => setSelected(example.log_id)}
                        className="mt-1 accent-[var(--color-evergreen)]"
                      />
                      <span>
                        <span className="block max-w-[70ch] truncate text-[13px]">{example.label}</span>
                        <span className="mono text-ink-faint">
                          {example.detail} · seen {example.count}x
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <label className="micro mt-4 block text-ink-faint" htmlFor="gap-fact">
                The missing fact
              </label>
              <textarea
                id="gap-fact"
                value={fact}
                onChange={(event) => setFact(event.target.value)}
                rows={2}
                placeholder="One fact that answers the selected search, in your own words."
                className="mt-1 w-full max-w-[640px] resize-none rounded-[3px] border border-line bg-paper-raised p-2 text-[13px] leading-5 focus:border-evergreen focus:outline-none"
              />
              <Button className="mt-2" onClick={fill} disabled={loading !== null || !selected || fact.trim().length < 10}>
                {loading === "fill" ? "Replaying…" : "Add and replay"}
              </Button>
            </>
          ) : (
            <p className="mt-2 text-[13px] text-ink-muted">No open gap right now.</p>
          )}
          {verify ? (
            <p className="mt-3 border-l-2 border-evergreen pl-3 text-[13px]" role="status">
              Replay outcome: <strong>{verify.outcome}</strong>
              {verify.before && verify.after
                ? ` · ${verify.before.band} ${verify.before.best_score.toFixed(2)} → ${verify.after.band} ${verify.after.best_score.toFixed(2)}`
                : ""}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
