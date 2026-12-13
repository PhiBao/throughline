import type { Projection } from "@/lib/types";
import { formatMoney } from "@/lib/planning/engine";

export function PlanSummary({ projection }: { projection: Projection }) {
  const figures = [
    { label: "Funded ratio", value: projection.fundedRatio.toFixed(2), note: "1.00 means the plan meets its goal" },
    { label: "First shortfall", value: projection.firstShortfallYear ? String(projection.firstShortfallYear) : "None", note: "to age 95" },
    { label: "At retirement", value: formatMoney(projection.retirementAssets), note: `needs ${formatMoney(projection.requiredAssets)}` },
  ];
  return (
    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {figures.map((figure) => (
        <div key={figure.label} className="border-t border-line pt-2">
          <dt className="micro text-ink-faint">{figure.label}</dt>
          <dd className="display-l mt-1 text-evergreen-deep">{figure.value}</dd>
          <dd className="small text-ink-muted">{figure.note}</dd>
        </div>
      ))}
    </dl>
  );
}
