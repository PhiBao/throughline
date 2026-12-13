export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 border-l border-dashed border-line-strong py-8 pl-6">
      <p className="title text-ink">{title}</p>
      {children ? <div className="max-w-[46ch] text-[13px] leading-5 text-ink-muted">{children}</div> : null}
      {action}
    </div>
  );
}
