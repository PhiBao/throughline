import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { ClientViewPanel } from "@/components/client-view/ClientViewPanel";
import { SimpleMarkdown } from "@/components/client-view/SimpleMarkdown";
import { isRole } from "@/lib/auth/roles";
import { readSharedView } from "@/lib/memory/read";
import { visibleSummaries } from "@/lib/memory/clientView";
import type { Role } from "@/lib/types";

export default async function ClientViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = await cookies();
  const raw = store.get("tl_role")?.value;
  const role: Role = isRole(raw) ? raw : "advisor";
  const view = await readSharedView(id);
  if (!view) notFound();
  const summaries = visibleSummaries(view.shared);

  if (role === "client") {
    return (
      <main className="mx-auto max-w-[720px] px-6 py-14">
        <p className="micro text-slate">Shared by your advisor</p>
        <h1 className="display-l mt-2 text-evergreen-deep">{view.client.name}</h1>
        <div className="mt-8 space-y-6">
          {summaries.length ? (
            summaries.map((item) => (
              <article key={item.id} className="border-t border-line pt-4">
                <p className="mono text-ink-faint">
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""}
                </p>
                <SimpleMarkdown text={item.text} />
              </article>
            ))
          ) : (
            <p className="text-ink-muted">Your advisor has not shared anything yet.</p>
          )}
        </div>
        <p className="small mt-12 border-t border-line pt-4 text-ink-faint">
          This view reads only the shared client workspace. Internal notes are not shown.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1080px] px-6 py-8">
      <Link href={`/client/${id}`} className="small text-ink-muted no-underline hover:text-ink">
        ← {view.client.name}
      </Link>
      <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="display-l text-evergreen-deep">Client view</h1>
        <p className="mono text-ink-faint">preview · {role}</p>
      </div>
      <p className="small mt-1 max-w-[70ch] text-ink-muted">
        What {view.client.name.split(" ")[0]} sees. Draft with full context, then publish deliberately.
      </p>
      <ClientViewPanel clientId={id} initialPublished={view.shared} />
    </main>
  );
}
