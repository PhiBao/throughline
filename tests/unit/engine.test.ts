import { describe, expect, it } from "vitest";
import { applyLifeEvent, projectPlan } from "../../lib/planning/engine";
import { LIFE_EVENTS } from "../../lib/planning/events";
import { clients } from "../../lib/data/fixtures";
import golden from "../../proof/plan-golden.json";
import type { PlanInputs } from "../../lib/types";

const maya = clients[0].plan;

describe("planning engine", () => {
  it("matches the hand-computed simple case", () => {
    const projection = projectPlan(
      {
        currentAge: 40,
        retireAge: 41,
        assets: 100000,
        annualContribution: 0,
        retirementExpenses: 10000,
        income: 80000,
        annualSavings: 0,
        goals: [],
        assumptionReturn: 0.1,
        assumptionInflation: 0,
      },
      { startYear: 2026, endAge: 60 },
    );
    // year 0: 100k * 1.1 = 110k; year 1: 110k * 1.1 - 10k = 111k; year 2: 112.1k
    expect(projection.years[0].assets).toBe(110000);
    expect(projection.years[1].assets).toBe(111000);
    expect(projection.years[2].assets).toBe(112100);
    expect(projection.retirementAssets).toBe(110000);
    expect(projection.firstShortfallYear).toBeNull();
  });

  it("finds the first shortfall year when the plan cannot pay", () => {
    const projection = projectPlan(
      {
        currentAge: 60,
        retireAge: 60,
        assets: 5000,
        annualContribution: 0,
        retirementExpenses: 50000,
        income: 0,
        annualSavings: 0,
        goals: [],
        assumptionReturn: 0.05,
        assumptionInflation: 0.03,
      },
      { startYear: 2026 },
    );
    expect(projection.firstShortfallYear).toBe(2026);
  });

  it("improves the funded ratio with a later retirement or a higher return", () => {
    const base = projectPlan(maya, { startYear: 2026 });
    const later = projectPlan({ ...maya, retireAge: maya.retireAge + 3 }, { startYear: 2026 });
    const richer = projectPlan({ ...maya, assumptionReturn: maya.assumptionReturn + 0.02 }, { startYear: 2026 });
    expect(later.fundedRatio).toBeGreaterThan(base.fundedRatio);
    expect(richer.fundedRatio).toBeGreaterThan(base.fundedRatio);
  });

  it("makes a care event more expensive, never cheaper", () => {
    const care = LIFE_EVENTS.find((event) => event.id === "parent-care")!;
    const base = projectPlan(maya, { startYear: 2026 });
    const scenario = projectPlan(applyLifeEvent(maya, care), { startYear: 2026 });
    expect(scenario.fundedRatio).toBeLessThan(base.fundedRatio);
  });

  it("still runs when retirement is already in the past", () => {
    const projection = projectPlan(
      {
        currentAge: 70,
        retireAge: 62,
        assets: 400000,
        annualContribution: 0,
        retirementExpenses: 40000,
        income: 0,
        annualSavings: 0,
        goals: [],
        assumptionReturn: 0.05,
        assumptionInflation: 0.025,
      },
      { startYear: 2026 },
    );
    expect(projection.years.length).toBeGreaterThan(10);
    expect(projection.fundedRatio).toBeGreaterThan(0);
  });

  it("matches the golden outputs", () => {
    for (const entry of golden.cases) {
      const projection = projectPlan(entry.inputs as PlanInputs, { startYear: 2026 });
      expect({
        fundedRatio: projection.fundedRatio,
        firstShortfallYear: projection.firstShortfallYear,
        retirementAssets: projection.retirementAssets,
      }).toEqual(entry.expected);
    }
  });
});
