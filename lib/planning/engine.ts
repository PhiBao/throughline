import type { LifeEvent, PlanInputs, Projection, ProjectionYear } from "../types";

export const DEFAULT_END_AGE = 95;

/**
 * Deterministic yearly projection. Nominal dollars, no randomness.
 * The LLM never calls this with its own numbers: the engine is the only source
 * of figures shown to the advisor or the client.
 */
export function projectPlan(
  inputs: PlanInputs,
  options: { startYear?: number; endAge?: number } = {},
): Projection {
  const startYear = options.startYear ?? 2026;
  const endAge = options.endAge ?? DEFAULT_END_AGE;
  const years: ProjectionYear[] = [];

  const goalByYear = new Map<number, number>();
  for (const goal of inputs.goals) {
    goalByYear.set(goal.year, (goalByYear.get(goal.year) ?? 0) + goal.amount);
  }

  const retirementAge = Math.max(inputs.retireAge, inputs.currentAge);
  let assets = inputs.assets;
  let retirementAssets = inputs.retireAge <= inputs.currentAge ? inputs.assets : 0;
  let firstShortfallYear: number | null = null;

  for (let age = inputs.currentAge; age <= endAge; age++) {
    const year = startYear + (age - inputs.currentAge);
    const working = age < retirementAge;
    const contribution = working ? inputs.annualContribution : 0;
    const growth = assets * inputs.assumptionReturn;
    const yearsRetired = Math.max(0, age - retirementAge);
    const retirementDraw = working
      ? 0
      : inputs.retirementExpenses * Math.pow(1 + inputs.assumptionInflation, yearsRetired);
    const goalOutflow = goalByYear.get(year) ?? 0;
    const outflows = retirementDraw + goalOutflow;
    if (age === retirementAge) retirementAssets = assets;
    const before = assets + growth + contribution;
    const previous = assets;
    assets = before - outflows;
    if (assets < 0 && firstShortfallYear === null) firstShortfallYear = year;
    years.push({
      year,
      age,
      assets: Math.round(assets),
      outflows: Math.round(outflows),
      net: Math.round(assets - previous),
    });
  }

  const retirementYears = Math.max(1, endAge - retirementAge);
  const realRate = (1 + inputs.assumptionReturn) / (1 + inputs.assumptionInflation) - 1;
  const annuity =
    Math.abs(realRate) < 1e-9
      ? retirementYears
      : (1 - Math.pow(1 + realRate, -retirementYears)) / realRate;
  const requiredAssets = inputs.retirementExpenses * annuity;
  const fundedRatio = requiredAssets > 0 ? retirementAssets / requiredAssets : retirementAssets >= 0 ? 1 : 0;

  return {
    years,
    fundedRatio: Number(fundedRatio.toFixed(3)),
    firstShortfallYear,
    retirementAssets: Math.round(retirementAssets),
    requiredAssets: Math.round(requiredAssets),
  };
}

/**
 * Applies a life event to the inputs. Events are illustrative scenario knobs,
 * not predictions: the label and detail say what changed.
 */
export function applyLifeEvent(inputs: PlanInputs, event: LifeEvent): PlanInputs {
  return {
    ...inputs,
    retireAge: Math.min(80, Math.max(inputs.currentAge + 1, inputs.retireAge + event.retireAgeDelta)),
    retirementExpenses: Math.max(1000, inputs.retirementExpenses + event.expenseDelta),
    assets: Math.max(0, inputs.assets + event.assetDelta),
    goals: event.goal ? [...inputs.goals, event.goal] : inputs.goals,
  };
}

export function formatMoney(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000) return `${sign}$${Math.round(abs / 1_000)}k`;
  return `${sign}$${Math.round(abs)}`;
}
