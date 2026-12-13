export function Skeleton({ lines = 2, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`animate-pulse space-y-2 ${className}`} aria-hidden>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-3 rounded-[1px] bg-line"
          style={{ width: `${index === lines - 1 ? 62 : 88 - index * 8}%` }}
        />
      ))}
    </div>
  );
}
