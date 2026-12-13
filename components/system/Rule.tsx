export function Rule({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  if (!label) {
    return <hr className={`m-0 border-0 border-t border-line ${className}`} />;
  }
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="micro shrink-0 text-ink-faint">{label}</span>
      <span className="h-px w-full bg-line" />
    </div>
  );
}
