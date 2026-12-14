"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { Rule } from "@/components/system/Rule";
import { Skeleton } from "@/components/system/Skeleton";
import type { Brief, BriefSection } from "@/lib/types";
import { BriefSectionView } from "./BriefSectionView";
import { GapPanel } from "./GapPanel";
import { ConflictPanel } from "./ConflictPanel";

type AgentInfo = { id: string; name: string; remit: string };
type AgentStatus = "waiting" | "running" | "done" | "error";

const statusLabel: Record<AgentStatus, string> = {
  waiting: "waiting",
  running: "searching memory…",
  done: "done",
  error: "failed",
};

export function BriefPanel({
  clientId,
  purpose,
  agents,
  initialBrief,
}: {
  clientId: string;
  purpose: string;
  agents: AgentInfo[];
  initialBrief: Brief | null;
}) {
  const [sections, setSections] = useState<BriefSection[]>(initialBrief?.sections ?? []);
  const [status, setStatus] = useState<Record<string, AgentStatus>>(
    Object.fromEntries(agents.map((agent) => [agent.id, initialBrief ? "done" : "waiting"])),
  );
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brief, setBrief] = useState<Brief | null>(initialBrief);

  async function prepare() {
    setRunning(true);
    setError(null);
    setSections([]);
    setBrief(null);
    setStatus(Object.fromEntries(agents.map((agent) => [agent.id, "waiting"])));
    try {
      const response = await fetch("/api/prepare", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId }),
      });
      if (!response.ok || !response.body) {
        const detail = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(detail?.error ?? `The brief request failed (${response.status}).`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as
            | { type: "agent_start"; agentId: string }
            | { type: "agent_done"; agentId: string; section: BriefSection }
            | { type: "agent_error"; agentId: string; message: string }
            | { type: "done"; brief: Brief }
            | { type: "error"; message: string };
          if (event.type === "agent_start") {
            setStatus((current) => ({ ...current, [event.agentId]: "running" }));
          } else if (event.type === "agent_done") {
            setSections((current) => [...current, event.section]);
            setStatus((current) => ({ ...current, [event.agentId]: "done" }));
          } else if (event.type === "agent_error") {
            setStatus((current) => ({ ...current, [event.agentId]: "error" }));
          } else if (event.type === "done") {
            setBrief(event.brief);
          } else if (event.type === "error") {
            setError(event.message);
          }
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The brief failed.");
    } finally {
      setRunning(false);
    }
  }

  const ordered = agents
    .map((agent) => sections.find((section) => section.agentId === agent.id))
    .filter((section): section is BriefSection => Boolean(section));

  return (
    <section className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_280px]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="micro text-ink-faint">Pre-meeting brief</h2>
            <p className="title mt-1">For {purpose}</p>
          </div>
          <Button onClick={prepare} disabled={running}>
            {running ? "Preparing…" : brief ? "Prepare again" : "Prepare review"}
          </Button>
        </div>
        {brief ? (
          <p className="small mt-2 text-ink-muted">
            Prepared {new Date(brief.preparedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })} ·{" "}
            {brief.sourceCount} sources · {brief.totalTokens} tokens
          </p>
        ) : (
          <p className="small mt-2 max-w-[62ch] text-ink-muted">
            Four agents will search this client&apos;s Meko datapack - shared client memory, your private
            notes, the firm&apos;s knowledge base and past conversations - and propose what matters for this
            meeting. Every proposal cites its sources; nothing is saved without you.
          </p>
        )}

        {error ? (
          <div className="mt-4">
            <ErrorState detail={error} retry={<Button variant="secondary" onClick={prepare}>Retry</Button>} />
          </div>
        ) : null}

        {running && !ordered.length ? (
          <div className="mt-6 max-w-[540px]">
            <Skeleton lines={4} />
          </div>
        ) : null}

        {ordered.map((section) => (
          <BriefSectionView key={section.agentId} section={section} clientId={clientId} />
        ))}
        <ConflictPanel clientId={clientId} />
        <GapPanel clientId={clientId} />
      </div>

      <aside className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <h2 className="micro text-ink-faint">Agents</h2>
        <ol className="mt-3 space-y-3">
          {agents.map((agent) => {
            const state = status[agent.id] ?? "waiting";
            return (
              <li key={agent.id} className="border-b border-line pb-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium">{agent.name}</span>
                  <span
                    className={`mono ${state === "error" ? "text-clay" : state === "done" ? "text-evergreen" : "text-ink-faint"}`}
                  >
                    {statusLabel[state]}
                  </span>
                </div>
                <p className="small mt-0.5 text-ink-muted">{agent.remit}</p>
              </li>
            );
          })}
        </ol>
        <Rule className="mt-6" />
        <p className="small mt-4 text-ink-muted">
          Each agent runs in its own Meko conversation, so its retrieval and reasoning are traceable in
          the Audit tab.
        </p>
      </aside>
    </section>
  );
}
