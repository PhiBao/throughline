import Link from "next/link";
import { Rule } from "@/components/system/Rule";
import { Tag } from "@/components/system/Tag";
import results from "@/proof/results.json";

const claims = [
  {
    claim: "Memory persists across agents and sessions",
    artifact: "Open a client: the story is read live from Meko (private via MCP, promoted via REST). Each entry keeps its source quote.",
    proof: "Audit tab, Memory ledger",
    status: "live",
  },
  {
    claim: "Humans govern what becomes collective memory",
    artifact: "Capture a meeting, then Share / Keep / Discard. The datapack's collective count changes by exactly one per share.",
    proof: "Capture -> Audit",
    status: "live",
  },
  {
    claim: "Every recommendation explains itself",
    artifact: "Any brief item opens Why this?: the agent's reasoning plus each cited memory resolved to its text. Unknown sources are marked unavailable, never invented.",
    proof: "Brief -> Why this?",
    status: "live",
  },
  {
    claim: "Curated memory beats stuffing the raw record",
    artifact: `${results.armB.correct}/${results.armB.of} correct runs with ${results.armB.inputTokens.toLocaleString()} input tokens vs ${results.armA.correct}/${results.armA.of} and ${results.armA.inputTokens.toLocaleString()} tokens stuffed: ${results.tokenReductionPct}% fewer tokens, same correctness. Multi-hop ${results.byKind["multi-hop"].memory.correct}/${results.byKind["multi-hop"].memory.of} vs ${results.byKind["multi-hop"].baseline.correct}/${results.byKind["multi-hop"].baseline.of}.`,
    proof: "proof/results.json",
    status: "measured",
  },
  {
    claim: "The client view cannot read the working record",
    artifact: "Only the shared datapack is ever opened for the client view; the role matrix returns refused for working memory and the API returns 403 before Meko is called.",
    proof: "tests/security/role-routing.test.ts",
    status: "tested",
  },
  {
    claim: "The memory loop closes: gap -> fix -> replay",
    artifact: `Meko grades searches; a weak search becomes a missing fact; the replay reports the band before and after. Current datapack quality: ${results.selfLearning && "qualityPct" in results.selfLearning ? `${results.selfLearning.qualityPct}% high-match` : "n/a"}; latest replay: ${results.selfLearning && "replayOutcome" in results.selfLearning ? String(results.selfLearning.replayOutcome) : "n/a"}. An earlier run of the same loop returned improved (low 0.2594 -> mid 0.5188).`,
    proof: "scripts/gap-demo.ts",
    status: "measured",
  },
];

const statusDot = { live: "shared", measured: "goal", tested: "decision" } as const;

export default function ProofPage() {
  return (
    <main className="mx-auto max-w-[900px] px-6 py-12">
      <p className="micro text-ink-faint">Proof, not promises</p>
      <h1 className="display-xl mt-2 text-evergreen-deep">What a judge can check</h1>
      <p className="mt-3 max-w-[64ch] text-ink-muted">
        Every claim below has an artifact you can open without trusting us. The numbers come from{" "}
        <span className="mono">proof/results.json</span>, produced by <span className="mono">pnpm measure</span>.
      </p>

      <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="border-t border-line pt-2">
          <dt className="micro text-ink-faint">Correctness</dt>
          <dd className="display-l mt-1 text-evergreen-deep">
            {results.armB.correct}/{results.armB.of}
          </dd>
          <dd className="small text-ink-muted">curated memory, same as stuffing</dd>
        </div>
        <div className="border-t border-line pt-2">
          <dt className="micro text-ink-faint">Input tokens</dt>
          <dd className="display-l mt-1 text-evergreen-deep">−{results.tokenReductionPct}%</dd>
          <dd className="small text-ink-muted">
            {results.armB.inputTokens.toLocaleString()} vs {results.armA.inputTokens.toLocaleString()}
          </dd>
        </div>
        <div className="border-t border-line pt-2">
          <dt className="micro text-ink-faint">Governance</dt>
          <dd className="display-l mt-1 text-evergreen-deep">3</dd>
          <dd className="small text-ink-muted">datapack tiers, one role matrix</dd>
        </div>
      </dl>

      <Rule className="mt-10" label="claim table" />
      <ol className="mt-2">
        {claims.map((row) => (
          <li key={row.claim} className="border-b border-line py-4">
            <div className="flex flex-wrap items-center gap-2">
              <Tag dot={statusDot[row.status as keyof typeof statusDot]}>{row.status}</Tag>
              <h2 className="text-[15px] font-medium">{row.claim}</h2>
            </div>
            <p className="mt-1 max-w-[72ch] text-[13px] leading-5 text-ink-muted">{row.artifact}</p>
            <p className="mono mt-1 text-ink-faint">{row.proof}</p>
          </li>
        ))}
      </ol>

      <section className="mt-10">
        <h2 className="micro text-ink-faint">Per question</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line">
                {["Question", "Stuffing", "Memory"].map((heading) => (
                  <th key={heading} className="micro py-2 pr-4 font-normal text-ink-faint">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.rows.map((row) => (
                <tr key={row.id} className="border-b border-line">
                  <td className="py-2 pr-4 text-[13px]">{row.question}</td>
                  <td className="mono py-2 pr-4 text-ink-muted">
                    {row.baseline.filter((run) => run.correct).length}/{row.baseline.length} ·{" "}
                    {row.baseline.reduce((total, run) => total + run.tokens, 0)}t
                  </td>
                  <td className="mono py-2 pr-4 text-ink-muted">
                    {row.memory.filter((run) => run.correct).length}/{row.memory.length} ·{" "}
                    {row.memory.reduce((total, run) => total + run.tokens, 0)}t
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="micro text-ink-faint">Reproduce</h2>
        <pre className="mono mt-2 overflow-x-auto border border-line bg-paper-raised p-3 text-ink-muted">
{`pnpm install
pnpm seed
pnpm measure`}
        </pre>
        <p className="small mt-3 max-w-[64ch] text-ink-muted">
          Limitations: one client set, two runs per question, exact-fact rubric, no LLM judge. The full method and
          the recorded revision are in <span className="mono">proof/methodology.md</span>.
        </p>
      </section>

      <p className="small mt-10">
        <Link href="/practice">← Back to the practice</Link>
      </p>
    </main>
  );
}
