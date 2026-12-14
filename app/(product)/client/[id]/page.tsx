import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { EmptyState } from "@/components/system/EmptyState";
import { Tabs } from "@/components/system/Tabs";
import { SimpleMarkdown } from "@/components/client-view/SimpleMarkdown";
import { Tag } from "@/components/system/Tag";
import { Timeline } from "@/components/story/Timeline";
import { BriefPanel } from "@/components/brief/BriefPanel";
import { PlanPanel } from "@/components/plan/PlanPanel";
import { LedgerTable } from "@/components/audit/LedgerTable";
import { RoleMatrix } from "@/components/audit/RoleMatrix";
import { RunTraceList } from "@/components/audit/RunTraceList";
import { FirmLessonPanel } from "@/components/audit/FirmLessonPanel";
import { DocumentsTab } from "@/components/documents/DocumentsTab";
import { AGENT_ROLES } from "@/lib/agents/roles";
import { loadLatestBrief } from "@/lib/memory/briefs";
import { isRole, ROLE_LABELS } from "@/lib/auth/roles";
import { readWorkspace } from "@/lib/memory/read";
import { summarizeMemories } from "@/lib/memory/story";
import type { Role } from "@/lib/types";

const tabs = [
  { id: "brief", label: "Brief" },
  { id: "story", label: "Story" },
  { id: "plan", label: "Plan" },
  { id: "documents", label: "Documents" },
  { id: "audit", label: "Audit" },
];

export default async function ClientPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab } = await searchParams;
  const store = await cookies();
  const raw = store.get("tl_role")?.value;
  const role: Role = isRole(raw) ? raw : "advisor";
  const workspace = await readWorkspace(id);
  if (!workspace) notFound();
  const { client } = workspace;
  const activeTab = role === "client" ? "story" : tab && tabs.some((item) => item.id === tab) ? tab : "story";

  const summary = summarizeMemories(workspace.memories);

  if (role === "client") {
    return (
      <main className="mx-auto max-w-[760px] px-6 py-12">
        <p className="micro text-slate">Client view · shared by your advisor</p>
        <h1 className="display-l mt-2">{client.name}</h1>
        <p className="mt-2 text-ink-muted">
          This view reads only the shared client workspace. Internal notes and signals are not shown.
        </p>
        <section className="mt-10 space-y-4">
          {workspace.sharedMemoryTexts.map((text, index) => (
            <article key={index} className="border-b border-line pb-4">
              <SimpleMarkdown text={text} />
            </article>
          ))}
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8">
      <header>
        <Link href="/practice" className="small text-ink-muted no-underline hover:text-ink">
          ← Practice
        </Link>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display-l text-evergreen-deep">{client.name}</h1>
            <p className="small mt-1 text-ink-muted">
              {client.household} · age {client.age} · {client.occupation} · {client.risk}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Tag>{ROLE_LABELS[role]}</Tag>
            <span className="mono text-ink-faint">
              Next · {new Date(client.nextMeeting.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
            {role === "advisor" ? (
              <Link href={`/client/${client.id}/client-view`} className="small text-evergreen underline underline-offset-4">
                Client view
              </Link>
            ) : null}
          </div>
        </div>
        <p className="mt-3 max-w-[70ch] text-[14px] leading-6 text-ink-muted">{client.summary}</p>
      </header>

      <div className="mt-6">
        <Tabs tabs={tabs} active={activeTab} hrefFor={(value) => `/client/${client.id}?tab=${value}`} />
      </div>

      {activeTab === "brief" ? (
        <BriefPanel
          clientId={client.id}
          purpose={client.nextMeeting.purpose}
          agents={AGENT_ROLES.map((agent) => ({ id: agent.id, name: agent.name, remit: agent.remit }))}
          initialBrief={await loadLatestBrief(client.id)}
        />
      ) : activeTab === "audit" ? (
        <section className="mt-6 max-w-[900px] space-y-10">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="micro text-ink-faint">Memory ledger</h2>
              <p className="mono text-ink-faint">
                collective {workspace.counts?.collective ?? 0} · private {workspace.counts?.memory ?? 0} · knowledge{" "}
                {workspace.counts?.knowledge ?? 0}
              </p>
            </div>
            <LedgerTable audit={workspace.state?.audit ?? []} proposals={workspace.state?.proposals ?? []} />
          </div>
          <div>
            <h2 className="micro text-ink-faint">Who can see what</h2>
            <RoleMatrix role={role} />
          </div>
          <div>
            <h2 className="micro text-ink-faint">Agent runs</h2>
            <RunTraceList runs={workspace.state?.briefs ?? []} />
          </div>
          <FirmLessonPanel clientId={client.id} />
        </section>
      ) : activeTab === "documents" ? (
        <DocumentsTab datapacks={workspace.datapacks} />
      ) : activeTab === "plan" ? (
        <PlanPanel clientId={client.id} initialInputs={client.plan} />
      ) : activeTab === "story" ? (
        <section className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_260px]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="micro text-ink-faint">The story so far</h2>
              <p className="small text-ink-muted">
                {summary.total} remembered · {summary.signals} signals · {summary.openLoops} open loops
              </p>
            </div>
            {workspace.memories.length ? (
              <Timeline meetings={client.meetings} memories={workspace.memories} />
            ) : (
              <div className="mt-6">
                <EmptyState title="Nothing remembered yet.">
                  Capture the first meeting and Throughline will keep what matters.
                </EmptyState>
              </div>
            )}
          </div>
          <aside className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <h2 className="micro text-ink-faint">Open loops</h2>
            <ul className="mt-3 space-y-3">
              {workspace.memories
                .filter((memory) => memory.type === "open_loop")
                .slice(0, 5)
                .map((memory) => (
                  <li key={memory.memoryId} className="text-[13px] leading-5">
                    {memory.text}
                    <span className="mono mt-0.5 block text-ink-faint">{memory.meetingDate}</span>
                  </li>
                ))}
            </ul>
            <h2 className="micro mt-8 text-ink-faint">Quiet signals</h2>
            <ul className="mt-3 space-y-3">
              {workspace.memories
                .filter((memory) => memory.type === "signal")
                .slice(0, 5)
                .map((memory) => (
                  <li key={memory.memoryId} className="border-l-2 border-amber pl-3 text-[13px] leading-5">
                    {memory.text}
                    <span className="mono mt-0.5 block text-ink-faint">{memory.meetingDate}</span>
                  </li>
                ))}
            </ul>
          </aside>
        </section>
      ) : (
        <section className="mt-10 max-w-[720px]">
          <EmptyState title={`${tabs.find((item) => item.id === activeTab)?.label} is being built.`}>
            This surface lands in a later task of the same build.
          </EmptyState>
        </section>
      )}
    </main>
  );
}
