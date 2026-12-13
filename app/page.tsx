export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[1080px] flex-col px-6 py-10">
      <header className="flex items-center justify-between border-b hairline pb-4">
        <span className="title tracking-tight">Throughline</span>
        <span className="micro text-ink-muted">Client memory for advisors</span>
      </header>
      <section className="mt-24 max-w-[720px]">
        <h1 className="display-xl text-evergreen-deep">
          Every client meeting starts where the last one ended.
        </h1>
        <p className="mt-6 max-w-[520px] text-ink-muted">
          Throughline remembers what your clients told you, what they hesitated
          about, and what you promised - so your agents, your team and you walk
          into every meeting already knowing the story.
        </p>
      </section>
    </main>
  );
}
