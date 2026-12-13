export function Meter({
  value,
  label,
}: {
  value: 1 | 2 | 3;
  label?: string;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={`w-1 rounded-[1px] ${step === 1 ? "h-1.5" : step === 2 ? "h-2.5" : "h-3.5"} ${
              step <= value ? "bg-evergreen" : "bg-line-strong"
            }`}
          />
        ))}
      </span>
      {label ? <span className="micro text-ink-faint">{label}</span> : null}
      <span className="sr-only">{value} of 3</span>
    </span>
  );
}
