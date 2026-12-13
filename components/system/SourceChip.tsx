const prefixes: Record<"memory" | "document" | "artifact" | "run", string> = {
  memory: "mem_",
  document: "doc_",
  artifact: "art_",
  run: "run_",
};

function shorten(id: string, kind: keyof typeof prefixes): string {
  const clean = id.replace(/^[a-z]+_/, "");
  if (kind === "document") return clean.length > 18 ? `${clean.slice(0, 18)}…` : clean;
  return clean.slice(0, 8);
}

export function SourceChip({
  id,
  kind = "memory",
  label,
}: {
  id: string;
  kind?: "memory" | "document" | "artifact" | "run";
  label?: string;
}) {
  const text = label ?? `${prefixes[kind]}${shorten(id, kind)}`;
  return (
    <span
      title={id}
      className="mono inline-flex max-w-[220px] items-center truncate rounded-[3px] border border-line bg-paper-raised px-1.5 py-0.5 text-ink-muted"
    >
      {text}
    </span>
  );
}
