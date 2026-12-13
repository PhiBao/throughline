import { ROLES, ROLE_LABELS, canRead, canWrite } from "@/lib/auth/roles";
import type { DatapackKind, Role } from "@/lib/types";

const kinds: { kind: DatapackKind; label: string }[] = [
  { kind: "firm", label: "Firm knowledge" },
  { kind: "working", label: "Client working memory" },
  { kind: "shared", label: "Client shared memory" },
];

function cell(role: Role, kind: DatapackKind) {
  if (canWrite(role, kind)) return "read + write";
  if (canRead(role, kind)) return "read";
  return "refused";
}

export function RoleMatrix({ role }: { role: Role }) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-line">
            <th className="micro py-2 pr-4 font-normal text-ink-faint">View</th>
            {kinds.map((item) => (
              <th key={item.kind} className="micro py-2 pr-4 font-normal text-ink-faint">
                {item.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROLES.map((item) => (
            <tr key={item} className={`border-b border-line ${item === role ? "bg-paper-raised" : ""}`}>
              <th className="py-2 pr-4 text-[13px] font-medium">
                {ROLE_LABELS[item]}
                {item === role ? <span className="mono ml-2 text-evergreen">you</span> : null}
              </th>
              {kinds.map((kind) => {
                const value = cell(item, kind.kind);
                return (
                  <td
                    key={kind.kind}
                    className={`mono py-2 pr-4 ${value === "refused" ? "text-clay" : "text-ink-muted"}`}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small mt-2 text-ink-muted">
        The client view agent is only ever constructed with the shared datapack; a request for anything
        else is refused before Meko is called.
      </p>
    </div>
  );
}
