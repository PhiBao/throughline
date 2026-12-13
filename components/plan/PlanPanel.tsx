"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { SourceChip } from "@/components/system/SourceChip";
import { applyLifeEvent, projectPlan } from "@/lib/planning/engine";
import { LIFE_EVENTS } from "@/lib/planning/events";
import type { PlanInputs } from "@/lib/types";
import { PlanSummary } from "./PlanSummary";
import { ProjectionChart } from "./ProjectionChart";
import { ScenarioControls } from "./ScenarioControls";

type Narrative = {
  headline: string;
  explanation: string;
  tradeoffs: string[];
  sources: { id: string; kind: string; text: string }[];
};

export function PlanPanel({ clientId, initialInputs }: { clientId: string; initialInputs: PlanInputs }) {
  const [inputs, setInputs] = useState<PlanInputs>(initialInputs);
  const [eventId, setEventId] = useState<string | null>(null);
  const [narrative, setNarrative] = useState<Narrative | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const event = LIFE_EVENTS.find((item) => item.id === eventId) ?? null;
  const effective = useMemo(() => (event ? applyLifeEvent(inputs, event) : inputs), [inputs, event]);
  const projection = useMemo(() => projectPlan(effective, { startYear: 2026 }), [effective]);
  const base = useMemo(() => projectPlan(inputs, { startYear: 2026 }), [inputs]);

  async function explain() {
    setRunning(true);
    setError(null);
    setNarrative(null);
    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientId, inputs: effective, scenarioId: eventId }),
      });
      const json = (await response.json()) as Narrative & { error?: string };
      if (!response.ok) throw new Error(json.error ?? `Explanation failed (${response.status}).`);
      setNarrative(json);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Explanation failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_280px]">
      <div className="min-w-0">
        <h2 className="micro text-ink-faint">Projection</h2>
        <div className="mt-3">
          <ProjectionChart
            projection={projection}
            base={event ? base : undefined}
            label={event ? event.label : "current plan"}
          />
        </div>
        <div className="mt-6">
          <PlanSummary projection={projection} />
        </div>

        <div className="mt-8 border-t border-line pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="micro text-ink-faint">Why</h2>
            <Button variant="secondary" onClick={explain} disabled={running}>
              {running ? "Explaining…" : "Explain this projection"}
            </Button>
          </div>
          {error ? (
            <div className="mt-3">
              <ErrorState detail={error} />
            </div>
          ) : null}
          {narrative ? (
            <div className="mt-3 max-w-[70ch]">
              <p className="title">{narrative.headline}</p>
              <p className="mt-1 text-[14px] leading-6 text-ink-muted">{narrative.explanation}</p>
              {narrative.tradeoffs.length ? (
                <ul className="mt-3 list-none space-y-1 border-l border-line pl-4">
                  {narrative.tradeoffs.map((tradeoff) => (
                    <li key={tradeoff} className="text-[13px] leading-5">
                      {tradeoff}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {narrative.sources.map((source) => (
                  <SourceChip key={source.id} id={source.id} kind={source.kind === "document" ? "document" : "memory"} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <p className="small mt-6 text-ink-faint">
          A deterministic illustration, not advice. Figures come from the engine; the agent only explains
          them.
        </p>
      </div>

      <aside className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <h2 className="micro text-ink-faint">What if</h2>
        <div className="mt-3">
          <ScenarioControls
            inputs={inputs}
            events={LIFE_EVENTS}
            selectedEvent={eventId}
            onChange={setInputs}
            onEvent={setEventId}
          />
        </div>
      </aside>
    </section>
  );
}
