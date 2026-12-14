import { Tag } from "@/components/system/Tag";
import { restListDocuments, type MekoDocument } from "@/lib/meko/rest";
import type { DatapackIds } from "@/lib/memory/read";

const groups: { key: keyof DatapackIds; label: string; note: string }[] = [
  { key: "firm", label: "Firm knowledge", note: "planning and compliance standards every agent can read" },
  { key: "working", label: "Client files", note: "visible to the advisor team" },
  { key: "shared", label: "Shared with client", note: "the client workspace only" },
];

function statusTone(status: string) {
  if (status === "COMPLETED") return "shared" as const;
  if (status === "PROCESSING" || status === "QUEUED" || status === "NOT_STARTED" || status === "RETRY") return "signal" as const;
  return "event" as const;
}

export async function DocumentsTab({ datapacks }: { datapacks: DatapackIds }) {
  const loaded: { label: string; note: string; items: MekoDocument[] }[] = [];
  for (const group of groups) {
    const id = datapacks[group.key];
    if (!id) continue;
    loaded.push({ label: group.label, note: group.note, items: await restListDocuments(id) });
  }
  return (
    <section className="mt-6 max-w-[900px] space-y-8">
      {loaded.map((group) => (
        <div key={group.label}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-2">
            <h2 className="micro text-ink-faint">{group.label}</h2>
            <p className="small text-ink-muted">{group.note}</p>
          </div>
          {group.items.length ? (
            <ul>
              {group.items.map((doc) => (
                <li key={doc.id} className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line py-2.5">
                  <span className="min-w-0 truncate text-[14px]">{doc.document_name.split("/").pop()}</span>
                  <span className="flex items-center gap-3">
                    {doc.size_bytes ? <span className="mono text-ink-faint">{Math.round(doc.size_bytes / 1024)} KB</span> : null}
                    <Tag dot={statusTone(doc.status)}>{doc.status.toLowerCase()}</Tag>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[13px] text-ink-muted">No documents here yet.</p>
          )}
        </div>
      ))}
      <p className="small text-ink-faint">
        A file that is still indexing cannot be searched yet; the status above is Meko&apos;s own.
      </p>
    </section>
  );
}
