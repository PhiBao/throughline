export function ErrorState({
  title = "Something did not come back",
  detail,
  retry,
}: {
  title?: string;
  detail?: string;
  retry?: React.ReactNode;
}) {
  return (
    <div className="border-l-2 border-clay bg-paper-raised py-4 pl-5 pr-4" role="alert">
      <p className="text-[13px] font-medium text-ink">{title}</p>
      {detail ? <p className="mt-1 text-[13px] leading-5 text-ink-muted">{detail}</p> : null}
      {retry ? <div className="mt-3">{retry}</div> : null}
    </div>
  );
}
