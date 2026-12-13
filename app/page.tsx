import Link from "next/link";

function Mark() {
  return (
    <svg viewBox="0 0 96 32" width="58" height="20" aria-hidden className="inline-block">
      <path
        d="M4 16 H34 A 12 12 0 1 1 58 16 H92"
        fill="none"
        stroke="var(--color-evergreen)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

const thread = [
  {
    date: "Feb 11 · Annual review",
    text: "Wants to retire at 62, but does not want the plan to depend on a business sale.",
    signal: false,
  },
  {
    date: "Jun 3 · Planning session",
    text: "Worried about her mother's care costs. Wei-Lin moves in in April.",
    signal: true,
  },
  {
    date: "Oct 14 · Call after the hospital",
    text: "Assisted living is quoted at $7,200/month. Asks what happens if the money runs out.",
    signal: false,
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1080px] flex-col px-6">
      <header className="flex h-16 items-center justify-between border-b border-line">
        <span className="flex items-center gap-3">
          <Mark />
          <span className="title tracking-tight text-ink">Throughline</span>
        </span>
        <Link href="/practice" className="small text-evergreen underline underline-offset-4 hover:text-evergreen-deep">
          Open the demo →
        </Link>
      </header>

      <section className="mt-20 max-w-[820px]">
        <p className="micro text-ink-faint">Client memory for financial advisors</p>
        <h1 className="display-xl mt-3 text-evergreen-deep">
          Every client meeting starts where the last one ended.
        </h1>
        <p className="mt-6 max-w-[560px] text-[16px] leading-7 text-ink-muted">
          Throughline remembers what your clients told you, what they hesitated about, and what you
          promised - so your agents, your team and you walk into every meeting already knowing the story.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/practice"
            className="rounded-[3px] border border-evergreen bg-evergreen px-5 py-2.5 text-[13px] font-medium text-paper no-underline hover:bg-evergreen-deep"
          >
            Open the practice
          </Link>
          <Link
            href="/proof"
            className="rounded-[3px] border border-ink px-5 py-2.5 text-[13px] font-medium text-ink no-underline hover:bg-ink hover:text-paper"
          >
            See the proof
          </Link>
        </div>
      </section>

      <section className="mt-20 border-t border-line pt-8" aria-labelledby="thread-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="thread-title" className="micro text-ink-faint">
            One client, three meetings, one thread
          </h2>
          <span className="mono text-ink-faint">maya-2026 · synthetic</span>
        </div>
        <ol className="thread relative mt-6 max-w-[680px] list-none">
          {thread.map((node) => (
            <li key={node.date} className="relative pb-8 pl-8">
              <span
                aria-hidden
                className={`absolute left-[2px] top-1.5 h-3 w-3 rounded-full border ${
                  node.signal ? "border-amber bg-amber-soft" : "border-evergreen bg-paper"
                }`}
              />
              <p className={`mono ${node.signal ? "text-amber" : "text-ink-faint"}`}>{node.date}</p>
              <p className="mt-1 max-w-[54ch] text-[14px] leading-6">
                {node.signal ? <span className="micro mr-2 text-amber">noticed</span> : null}
                {node.text}
              </p>
            </li>
          ))}
        </ol>
        <p className="max-w-[60ch] text-[13px] leading-5 text-ink-muted">
          The June signal is what October&apos;s decision needed. Throughline keeps it, cites it, and brings
          it back at the right moment - in every agent, not just the one that heard it.
        </p>
      </section>

      <section className="mt-12 grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-3">
        {[
          { title: "Shared by every agent", body: "One datapack per client, read by all four specialists and governed by role." },
          { title: "Approved by a human", body: "Nothing becomes team memory without the advisor's explicit decision." },
          { title: "Explainable by default", body: "Every recommendation resolves to the memories and documents behind it." },
        ].map((item) => (
          <div key={item.title} className="border-l border-line pl-4">
            <h3 className="text-[13px] font-medium">{item.title}</h3>
            <p className="small mt-1 text-ink-muted">{item.body}</p>
          </div>
        ))}
      </section>

      <footer className="mt-auto flex flex-wrap items-baseline justify-between gap-2 border-t border-line py-8 text-[12px] text-ink-faint">
        <span>Synthetic data only. An illustration, not financial advice.</span>
        <span className="mono">ContextCon 2026 · Meko + YugabyteDB</span>
      </footer>
    </main>
  );
}
