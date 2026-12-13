export function Tabs({
  tabs,
  active,
  hrefFor,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  hrefFor: (id: string) => string;
}) {
  return (
    <nav aria-label="Client sections" className="flex gap-6 border-b border-line">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <a
            key={tab.id}
            href={hrefFor(tab.id)}
            aria-current={isActive ? "page" : undefined}
            className={`-mb-px border-b-2 pb-2.5 text-[13px] font-medium transition-colors ${
              isActive
                ? "border-evergreen text-ink"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </a>
        );
      })}
    </nav>
  );
}
