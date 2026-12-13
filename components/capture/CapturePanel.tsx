"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { Rule } from "@/components/system/Rule";
import { Skeleton } from "@/components/system/Skeleton";
import type { Proposal } from "@/lib/types";
import { ProposalCard } from "./ProposalCard";
import { DecisionBar } from "./DecisionBar";
import type { DecisionAction } from "@/lib/memory/ledger";

export function CapturePanel({
  clientId,
  initialProposals,
}: {
  clientId: string;
  initialProposals: Proposal[];
}) {
  const [notes, setNotes] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [dropped, setDropped] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState({ shared: 0, kept: 0, discarded: 0 });
  const [counts, setCounts] = useState<{ collective: number; private: number } | null>(null);

  async function extract() {
    setRunning(true);
    setError(null);
    try {
      const response = await fetch("/api/capture", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId, notes }),
      });
      const json = (await response.json()) as { proposals?: Proposal[]; dropped?: number; error?: string };
      if (!response.ok) throw new Error(json.error ?? `Capture failed (${response.status}).`);
      setProposals((current) => [...json.proposals ?? [], ...current]);
      setDropped(json.dropped ?? 0);
      setNotes("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Capture failed.");
    } finally {
      setRunning(false);
    }
  }

  async function decide(proposal: Proposal, action: DecisionAction) {
    setBusyId(proposal.id);
    setError(null);
    try {
      const text = drafts[proposal.id] ?? proposal.text;
      const response = await fetch("/api/decide", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId, proposalId: proposal.id, action, text }),
      });
      const json = (await response.json()) as {
        error?: string;
        counts?: { collective: number; private: number };
      };
      if (!response.ok) throw new Error(json.error ?? `Decision failed (${response.status}).`);
      setProposals((current) => current.filter((item) => item.id !== proposal.id));
      setOutcomes((current) => ({
        ...current,
        [action === "share" ? "shared" : action === "keep" ? "kept" : "discarded"]:
          current[action === "share" ? "shared" : action === "keep" ? "kept" : "discarded"] + 1,
      }));
      if (json.counts) setCounts(json.counts);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Decision failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr]">
      <section>
        <h2 className="micro text-ink-faint">Meeting notes</h2>
        <p className="small mt-1 text-ink-muted">
          Paste what you wrote, or the transcript. Throughline extracts only what the notes support, and
          you decide what is remembered.
        </p>
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={14}
          maxLength={20000}
          aria-label="Meeting notes"
          placeholder="Maya called after her mother's hospital stay. Wei-Lin needs a higher level of care; assisted living is quoted at $7,200/month…"
          className="mt-3 w-full resize-y rounded-[3px] border border-line bg-paper-raised p-4 text-[14px] leading-6 text-ink placeholder:text-ink-faint focus:border-evergreen focus:outline-none"
        />
        <div className="mt-3 flex items-center justify-between gap-4">
          <span className="mono text-ink-faint">{notes.length} chars</span>
          <Button onClick={extract} disabled={running || notes.trim().length < 20}>
            {running ? "Reading the notes…" : "Extract what matters"}
          </Button>
        </div>
        {running ? (
          <div className="mt-4">
            <Skeleton lines={3} />
          </div>
        ) : null}
        {error ? (
          <div className="mt-4">
            <ErrorState detail={error} />
          </div>
        ) : null}
      </section>

      <section className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="micro text-ink-faint">Proposed memories</h2>
          <span className="mono text-ink-faint">{proposals.length}</span>
        </div>
        {dropped !== null ? (
          <p className="small mt-1 text-ink-muted" role="status">
            {dropped} {dropped === 1 ? "item was" : "items were"} dropped because the notes did not support
            an exact quote.
          </p>
        ) : null}
        <Rule className="mt-2" />
        {outcomes.shared + outcomes.kept + outcomes.discarded > 0 ? (
          <p className="small mt-2 text-ink-muted" role="status">
            {outcomes.shared} shared · {outcomes.kept} private · {outcomes.discarded} discarded
            {counts ? ` · collective memory now ${counts.collective}` : ""}
          </p>
        ) : null}
        {proposals.length ? (
          proposals.map((proposal) => (
            <ProposalCard
              key={proposal.id}
              proposal={{ ...proposal, text: drafts[proposal.id] ?? proposal.text }}
              onTextChange={(text) => setDrafts((current) => ({ ...current, [proposal.id]: text }))}
              footer={
                <DecisionBar
                  disabled={busyId === proposal.id}
                  onDecide={(action) => decide(proposal, action)}
                />
              }
            />
          ))
        ) : (
          <p className="mt-4 max-w-[46ch] text-[13px] leading-5 text-ink-muted">
            Nothing proposed yet. Paste notes on the left and extract.
          </p>
        )}
      </section>
    </div>
  );
}
