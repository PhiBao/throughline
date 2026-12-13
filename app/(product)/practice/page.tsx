import Link from "next/link";
import { cookies } from "next/headers";
import { Tag } from "@/components/system/Tag";
import { isRole } from "@/lib/auth/roles";
import { clients } from "@/lib/data/fixtures";
import type { Role } from "@/lib/types";

function formatMeeting(value: string): string {
  return new Date(value).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function PracticePage() {
  const store = await cookies();
  const raw = store.get("tl_role")?.value;
  const role: Role = isRole(raw) ? raw : "advisor";

  const recentSignals = clients
    .flatMap((client) =>
      client.meetings.flatMap((meeting) =>
        meeting.memories
          .filter((memory) => memory.type === "signal")
          .map((memory) => ({ client, meeting, memory })),
      ),
    )
    .slice(-3)
    .reverse();

  return (
    <main className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-6 py-10 md:grid-cols-[300px_1fr]">
      <aside aria-label="Clients">
        <div className="flex items-baseline justify-between border-b border-line pb-2">
          <h2 className="micro text-ink-faint">Clients</h2>
          <span className="mono text-ink-faint">{role === "client" ? "1" : clients.length}</span>
        </div>
        {role === "client" ? (
          <p className="mt-4 text-[13px] leading-5 text-ink-muted">
            The client view opens one shared workspace at a time. Ask your advisor for the link to
            your client page.
          </p>
        ) : (
          <ul className="mt-2">
            {clients.map((client) => {
              const openLoops = client.meetings
                .flatMap((meeting) => meeting.memories)
                .filter((memory) => memory.type === "open_loop").length;
              return (
                <li key={client.id}>
                  <Link
                    href={`/client/${client.id}`}
                    className="group block border-l-2 border-transparent py-3 pl-3 no-underline transition-colors hover:border-evergreen"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="title text-ink group-hover:text-evergreen-deep">{client.name}</span>
                      {openLoops > 0 ? (
                        <span className="mono shrink-0 text-amber" title={`${openLoops} open loops`}>
                          ● {openLoops}
                        </span>
                      ) : null}
                    </span>
                    <span className="small mt-0.5 block text-ink-muted">{client.household}</span>
                    <span className="mono mt-1 block text-ink-faint">
                      Next · {formatMeeting(client.nextMeeting.at)}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      <div className="min-w-0">
        <h1 className="display-l text-evergreen-deep">Today</h1>
        <p className="small mt-1 text-ink-muted">
          {role === "advisor"
            ? "Three meetings this week. Two clients are waiting on a decision."
            : role === "compliance"
              ? "Read-only view of client workspaces and their decision trails."
              : role === "client"
                ? "You can only see what has been shared with you."
                : "Working view: you can add memories, not change the firm's knowledge."}
        </p>

        <section className="mt-8 border-y border-line py-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <p className="micro text-ink-faint">Next meeting</p>
              <p className="title mt-1">{clients[0].name}</p>
              <p className="small text-ink-muted">
                {formatMeeting(clients[0].nextMeeting.at)} · {clients[0].nextMeeting.purpose}
              </p>
            </div>
            <Link
              href={`/client/${clients[0].id}?tab=brief`}
              className="rounded-[3px] border border-evergreen bg-evergreen px-4 py-2 text-[13px] font-medium text-paper no-underline hover:bg-evergreen-deep"
            >
              Prepare review
            </Link>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-baseline justify-between border-b border-line pb-2">
            <h2 className="micro text-ink-faint">Recently noticed</h2>
            <span className="small text-ink-muted">Quiet signals across the practice</span>
          </div>
          <ul className="mt-2">
            {recentSignals.map(({ client, meeting, memory }) => (
              <li key={memory.key} className="border-b border-line py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag dot="signal">Signal</Tag>
                  <span className="mono text-ink-faint">
                    {client.name} · {meeting.date}
                  </span>
                </div>
                <p className="mt-2 max-w-[62ch] text-[14px] leading-6">{memory.text}</p>
                <p className="small mt-1 max-w-[62ch] italic text-ink-muted">“{memory.quote}”</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
