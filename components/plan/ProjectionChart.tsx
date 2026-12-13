import type { Projection } from "@/lib/types";
import { formatMoney } from "@/lib/planning/engine";

const W = 640;
const H = 220;
const PAD = { top: 16, right: 12, bottom: 26, left: 44 };

export function ProjectionChart({
  projection,
  base,
  label,
}: {
  projection: Projection;
  base?: Projection;
  label: string;
}) {
  const years = projection.years;
  const values = years.map((year) => year.assets);
  const baseline = base?.years.map((year) => year.assets) ?? [];
  const max = Math.max(...values, ...baseline, 1000);
  const min = Math.min(0, ...values, ...baseline);
  const x = (index: number) => PAD.left + (index / Math.max(1, years.length - 1)) * (W - PAD.left - PAD.right);
  const y = (value: number) => PAD.top + ((max - value) / (max - min)) * (H - PAD.top - PAD.bottom);
  const path = (series: number[]) => series.map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(value).toFixed(1)}`).join(" ");
  const zeroY = y(0);
  const firstShortfallIndex = years.findIndex((year) => year.assets < 0);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full">
        <rect x={0} y={0} width={W} height={H} fill="var(--color-paper-raised)" />
        {[0, 0.5, 1].map((tick) => {
          const value = max - tick * (max - min);
          return (
            <g key={tick}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(value)} y2={y(value)} stroke="var(--color-line)" strokeWidth={1} />
              <text x={PAD.left - 6} y={y(value) + 3} textAnchor="end" fontSize={9} fill="var(--color-ink-faint)" fontFamily="var(--font-mono)">
                {formatMoney(value)}
              </text>
            </g>
          );
        })}
        <line x1={PAD.left} x2={W - PAD.right} y1={zeroY} y2={zeroY} stroke="var(--color-ink-faint)" strokeWidth={1} strokeDasharray="2 3" />
        {firstShortfallIndex > -1 ? (
          <rect
            x={x(firstShortfallIndex)}
            y={zeroY}
            width={W - PAD.right - x(firstShortfallIndex)}
            height={Math.max(0, H - PAD.bottom - zeroY)}
            fill="var(--color-amber-soft)"
            opacity={0.7}
          />
        ) : null}
        {baseline.length ? (
          <path d={path(baseline)} fill="none" stroke="var(--color-ink-faint)" strokeWidth={1.2} strokeDasharray="4 4" />
        ) : null}
        <path d={path(values)} fill="none" stroke="var(--color-evergreen)" strokeWidth={1.8} />
        {years.map((year, index) =>
          index % 10 === 0 || index === years.length - 1 ? (
            <text key={year.year} x={x(index)} y={H - 8} textAnchor="middle" fontSize={9} fill="var(--color-ink-faint)" fontFamily="var(--font-mono)">
              {year.year}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption className="small mt-2 flex flex-wrap items-center gap-4 text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 bg-evergreen" aria-hidden /> {label}
        </span>
        {base ? (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t border-dashed border-ink-faint" aria-hidden /> current plan
          </span>
        ) : null}
        {firstShortfallIndex > -1 ? (
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-3 bg-amber-soft" aria-hidden /> shortfall
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
