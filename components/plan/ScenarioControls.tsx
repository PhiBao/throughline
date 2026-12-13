"use client";

import { Tag } from "@/components/system/Tag";
import type { LifeEvent, PlanInputs } from "@/lib/types";

export function ScenarioControls({
  inputs,
  events,
  selectedEvent,
  onChange,
  onEvent,
}: {
  inputs: PlanInputs;
  events: LifeEvent[];
  selectedEvent: string | null;
  onChange: (next: PlanInputs) => void;
  onEvent: (eventId: string | null) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between border-b border-line pb-2">
        <span className="micro text-ink-faint">Retirement age</span>
        <span className="flex items-center gap-2">
          <button
            aria-label="Retire one year earlier"
            onClick={() => onChange({ ...inputs, retireAge: Math.max(inputs.currentAge + 1, inputs.retireAge - 1) })}
            className="h-6 w-6 rounded-[3px] border border-line text-ink-muted hover:border-line-strong hover:text-ink"
          >
            −
          </button>
          <span className="mono w-8 text-center text-ink">{inputs.retireAge}</span>
          <button
            aria-label="Retire one year later"
            onClick={() => onChange({ ...inputs, retireAge: Math.min(80, inputs.retireAge + 1) })}
            className="h-6 w-6 rounded-[3px] border border-line text-ink-muted hover:border-line-strong hover:text-ink"
          >
            +
          </button>
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between border-b border-line pb-2">
        <label htmlFor="return-select" className="micro text-ink-faint">
          Return assumption
        </label>
        <select
          id="return-select"
          value={inputs.assumptionReturn}
          onChange={(event) => onChange({ ...inputs, assumptionReturn: Number(event.target.value) })}
          className="mono rounded-[3px] border border-line bg-paper-raised px-2 py-1 text-ink"
        >
          {[0.035, 0.045, 0.055, 0.065].map((rate) => (
            <option key={rate} value={rate}>
              {(rate * 100).toFixed(1)}%
            </option>
          ))}
        </select>
      </div>

      <p className="micro mt-5 text-ink-faint">Life event</p>
      <ul className="mt-2">
        <li>
          <button
            onClick={() => onEvent(null)}
            className={`w-full border-l-2 py-2 pl-3 text-left text-[13px] ${
              selectedEvent === null ? "border-evergreen text-ink" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            None - current plan
          </button>
        </li>
        {events.map((event) => (
          <li key={event.id}>
            <button
              onClick={() => onEvent(event.id)}
              className={`w-full border-l-2 py-2 pl-3 text-left ${
                selectedEvent === event.id ? "border-evergreen" : "border-transparent"
              }`}
            >
              <span className="flex items-center gap-2 text-[13px] text-ink">
                {event.label}
                {event.retireAgeDelta ? <Tag>{event.retireAgeDelta > 0 ? "+" : ""}{event.retireAgeDelta} yr</Tag> : null}
              </span>
              <span className="small mt-0.5 block text-ink-muted">{event.detail}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
