export type TagDot = "signal" | "goal" | "decision" | "event" | "open" | "shared" | "private" | "none";

const dots: Record<TagDot, string> = {
  signal: "bg-amber",
  goal: "bg-evergreen",
  decision: "bg-slate",
  event: "bg-clay",
  open: "bg-ink-faint",
  shared: "bg-evergreen",
  private: "bg-transparent border border-ink-faint",
  none: "",
};

export function Tag({
  children,
  dot = "none",
  className = "",
}: {
  children: React.ReactNode;
  dot?: TagDot;
  className?: string;
}) {
  return (
    <span
      className={`micro inline-flex items-center gap-1.5 rounded-[3px] border border-line bg-paper-raised px-1.5 py-0.5 text-ink-muted ${className}`}
    >
      {dot !== "none" ? <span className={`h-1.5 w-1.5 rounded-full ${dots[dot]}`} aria-hidden /> : null}
      {children}
    </span>
  );
}
