import { Tag } from "@/components/system/Tag";
import type { AuditEntry, Proposal } from "@/lib/types";

type Row = {
  key: string;
  at: string;
  actor: string;
  action: string;
  excerpt: string;
  destination: string;
};

const actionDot = {
  proposed: "open",
  shared: "shared",
  kept: "private",
  discarded: "event",
  retired: "none",
  reviewed: "decision",
} as const;

export function LedgerTable({
  audit,
  proposals,
}: {
  audit: AuditEntry[];
  proposals: Proposal[];
}) {
  const rows: Row[] = [
    ...proposals.map((proposal) => ({
      key: `pending-${proposal.id}`,
      at: "pending",
      actor: "agent",
      action: "proposed",
      excerpt: proposal.text,
      destination: "awaiting your decision",
    })),
    ...audit
      .slice()
      .sort((a, b) => b.at.localeCompare(a.at))
      .map((entry) => ({
        key: entry.id,
        at: new Date(entry.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
        actor: entry.actor,
        action: entry.action,
        excerpt: entry.excerpt,
        destination: entry.destination,
      })),
  ];

  if (!rows.length) {
    return <p className="mt-3 text-[13px] text-ink-muted">No memory decisions yet.</p>;
  }

  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line">
            {["When", "Who", "Action", "Memory", "Destination"].map((heading) => (
              <th key={heading} className="micro py-2 pr-4 font-normal text-ink-faint">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-line align-top">
              <td className="mono py-2 pr-4 text-ink-faint">{row.at}</td>
              <td className="py-2 pr-4 text-[13px]">{row.actor}</td>
              <td className="py-2 pr-4">
                <Tag dot={actionDot[row.action as keyof typeof actionDot] ?? "none"}>{row.action}</Tag>
              </td>
              <td className="max-w-[380px] py-2 pr-4 text-[13px] leading-5">{row.excerpt}</td>
              <td className="py-2 text-[13px] text-ink-muted">{row.destination}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
