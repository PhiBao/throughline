import type { Meeting } from "@/lib/types";

export function MeetingNode({ meeting }: { meeting: Meeting }) {
  const date = new Date(`${meeting.date}T12:00:00`);
  return (
    <div className="relative pb-2 pl-8">
      <span className="absolute left-[3px] top-1.5 h-2.5 w-2.5 rounded-full border border-evergreen bg-paper" aria-hidden />
      <p className="mono text-ink-faint">
        {date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} ·{" "}
        {meeting.kind}
      </p>
      <h3 className="title mt-0.5">{meeting.title}</h3>
    </div>
  );
}
