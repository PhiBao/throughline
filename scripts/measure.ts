import { writeFileSync } from "node:fs";
import { loadEnv } from "./load-env";
import { chat } from "../lib/agents/llm";
import { clients } from "../lib/data/fixtures";
import { resolveDatapacks } from "../lib/memory/read";
import { restListPromotedMemories } from "../lib/meko/rest";
import { withMeko } from "../lib/meko/transport";
import {
  createConversation,
  searchKnowledge,
  searchMemory,
  selfLearningStatus,
  selfLearningVerify,
  type MekoContext,
} from "../lib/meko/tools";

loadEnv();

/**
 * Rubric: each group must have at least one matching token in the answer.
 * Groups are written from the fixtures before any run.
 */
type Question = {
  id: string;
  q: string;
  clientId: string;
  kind: "single-hop" | "multi-hop";
  groups: string[][];
};

const QUESTIONS: Question[] = [
  { id: "q01", q: "What is Maya's mother's name?", clientId: "maya", kind: "single-hop", groups: [["wei"]] },
  { id: "q02", q: "Which two children does Maya have?", clientId: "maya", kind: "single-hop", groups: [["jun"], ["ada"]] },
  { id: "q03", q: "What company did Maya found?", clientId: "maya", kind: "single-hop", groups: [["meridian"]] },
  { id: "q04", q: "What annual salary does Maya pay herself from the studio?", clientId: "maya", kind: "single-hop", groups: [["180"]] },
  { id: "q05", q: "What did Maya consider doing with the studio in October 2026?", clientId: "maya", kind: "single-hop", groups: [["sell"]] },
  { id: "q06", q: "Which child starts college in 2031?", clientId: "maya", kind: "single-hop", groups: [["jun"]] },
  { id: "q07", q: "What is the monthly quote for assisted living?", clientId: "maya", kind: "single-hop", groups: [["7,200", "7200"]] },
  { id: "q08", q: "What is the monthly quote for home care?", clientId: "maya", kind: "single-hop", groups: [["5,400", "5400"]] },
  { id: "q09", q: "How much per month are the care costs already?", clientId: "maya", kind: "single-hop", groups: [["2,800", "2800"]] },
  { id: "q10", q: "Who is the decision-maker and executor for her mother's affairs?", clientId: "maya", kind: "single-hop", groups: [["maya"]] },
  { id: "q11", q: "What did Maya decide about the 12-month cash reserve?", clientId: "maya", kind: "single-hop", groups: [["reserve"], ["keep", "kept", "maintain"]] },
  { id: "q12", q: "Which risk matters more to Maya: market risk or risk she cannot see?", clientId: "maya", kind: "single-hop", groups: [["can't see", "cannot see", "can’t see", "invisible"]] },
  { id: "mh01", q: "Which family member moved into Maya's home, and in which month of 2026?", clientId: "maya", kind: "multi-hop", groups: [["wei"], ["april"]] },
  { id: "mh02", q: "Which two retirement ages has Maya discussed with her advisor?", clientId: "maya", kind: "multi-hop", groups: [["62"], ["60"]] },
  { id: "mh03", q: "What did Maya consider selling earlier than planned, and what costs was she trying to cover?", clientId: "maya", kind: "multi-hop", groups: [["studio"], ["care", "college", "worry"]] },
  { id: "mh04", q: "For which two children does Maya have college plans, and in which years do they start?", clientId: "maya", kind: "multi-hop", groups: [["jun"], ["ada"], ["2031"], ["2036"]] },
  { id: "mh05", q: "What monthly care cost was Maya already paying in June, and what assisted-living quote did she get in October?", clientId: "maya", kind: "multi-hop", groups: [["2,800", "2800"], ["7,200", "7200"]] },
  { id: "mh06", q: "What renovation did Maya want to fund, and how did the advisor respond?", clientId: "maya", kind: "multi-hop", groups: [["in-law"], ["keep", "reserve", "no"]] },
  { id: "mh07", q: "Who was hired at the studio in 2026, and what did it let Maya consider?", clientId: "maya", kind: "multi-hop", groups: [["coo"], ["step back", "stepping back", "retire", "60"]] },
  { id: "mh08", q: "What did Maya ask her brother to split, and what did she say he was not involved in?", clientId: "maya", kind: "multi-hop", groups: [["paperwork"], ["weeds"]] },
];

const RUNS = 2;

function grade(answer: string, question: Question): boolean {
  const text = answer.toLowerCase();
  return question.groups.every((group) => group.some((token) => text.includes(token)));
}

const SYSTEM = `You answer questions about clients for a financial advisor.
Use only the material in the user message. Never guess.
If the answer is not in the material, answer exactly: unknown.
Answer in one short sentence, with the exact fact and no preamble.`;

async function answer(material: string, q: string) {
  const result = await chat(
    [
      { role: "system", content: SYSTEM },
      { role: "user", content: `MATERIAL:\n${material}\n\nQUESTION: ${q}` },
    ],
    220,
  );
  return { text: result.text.trim(), inputTokens: result.usage.inputTokens };
}

type RunResult = { correct: boolean; tokens: number; answer: string };

async function main() {
  // The baseline is what an advisor actually has: every client's notes and documents in one prompt.
  const rawMaterial = clients
    .map((client) =>
      [
        `# ${client.name}`,
        ...client.meetings.map((meeting) => `## ${meeting.date} - ${meeting.title}\n${meeting.notes}`),
        ...client.documents.map((doc) => `## ${doc.filename}\n${doc.content}`),
      ].join("\n\n"),
    )
    .join("\n\n");

  const rows: {
    id: string;
    kind: Question["kind"];
    question: string;
    baseline: RunResult[];
    memory: RunResult[];
  }[] = [];

  const contexts = new Map<string, { ctx: MekoContext; promoted: string[] }>();
  let selfLearning: Record<string, unknown> | null = null;
  await withMeko(async (mcp) => {
    for (const client of clients) {
      const datapacks = await resolveDatapacks(client.id);
      if (!datapacks.working) throw new Error(`seed the datapacks first (${client.id})`);
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working,
        agentId: "measure-agent",
        title: "Proof measurement v2",
      });
      contexts.set(client.id, {
        ctx: { datapackId: datapacks.working, agentId: "measure-agent", conversationId },
        promoted: (await restListPromotedMemories(datapacks.working)).map((row) => row.data),
      });
    }

    for (const question of QUESTIONS) {
      const entry = contexts.get(question.clientId);
      if (!entry) throw new Error(`no context for ${question.clientId}`);
      const baseline: RunResult[] = [];
      const memory: RunResult[] = [];
      for (let run = 0; run < RUNS; run++) {
        const a = await answer(rawMaterial, question.q);
        baseline.push({ correct: grade(a.text, question), tokens: a.inputTokens, answer: a.text });

        const memories = await searchMemory(mcp, entry.ctx, question.q, 5);
        const docs = await searchKnowledge(mcp, entry.ctx, question.q, 2);
        const material = [
          "Remembered client story:",
          ...entry.promoted.map((text) => `- ${text}`),
          "Relevant memories:",
          ...memories.map((row) => `- ${row.memory}`),
          "Knowledge base:",
          ...docs.map((row) => `- ${String(row.chunk_text ?? "").slice(0, 500)}`),
        ].join("\n");
        const b = await answer(material, question.q);
        memory.push({ correct: grade(b.text, question), tokens: b.inputTokens, answer: b.text });
      }
      rows.push({ id: question.id, kind: question.kind, question: question.q, baseline, memory });
      const mark = (runs: RunResult[]) => runs.map((run) => (run.correct ? "ok" : "miss")).join("/");
      console.log(`${question.id} ${question.kind} baseline ${mark(baseline)} | memory ${mark(memory)}`);
    }

    try {
      const entry = contexts.get("maya");
      if (entry) {
        const status = await selfLearningStatus(mcp, entry.ctx, "14d");
        const example = status.todos.find((todo) => todo.id === "add_context")?.examples?.[0];
        const outcome = example ? await selfLearningVerify(mcp, entry.ctx, example.log_id) : null;
        selfLearning = {
          qualityPct: status.quality.pct,
          searches: status.quality.searches,
          replayOutcome: outcome?.outcome ?? "no open example",
        };
      }
    } catch (error) {
      selfLearning = { error: error instanceof Error ? error.message : String(error) };
    }
  });

  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const tally = (arm: "baseline" | "memory", kind?: Question["kind"]) => {
    const selected = rows.filter((row) => !kind || row.kind === kind);
    const runs = selected.flatMap((row) => row[arm]);
    return { correct: runs.filter((run) => run.correct).length, of: runs.length, tokens: sum(runs.map((run) => run.tokens)) };
  };
  const a = tally("baseline");
  const b = tally("memory");

  const results = {
    date: new Date().toISOString(),
    client: "maya (with all three clients as the baseline haystack)",
    model: process.env.LLM_MODEL ?? "Qwen/Qwen3-30B-A3B-Instruct-2507",
    questions: QUESTIONS.length,
    runs: RUNS,
    armA: {
      label: "baseline: every client's meeting notes and documents stuffed into the prompt",
      correct: a.correct,
      of: a.of,
      inputTokens: a.tokens,
      tokensPerQuestion: Math.round(a.tokens / a.of),
    },
    armB: {
      label: "Throughline memory: promoted client memory + memory retrieval + knowledge base",
      correct: b.correct,
      of: b.of,
      inputTokens: b.tokens,
      tokensPerQuestion: Math.round(b.tokens / b.of),
    },
    tokenReductionPct: Number((100 * (1 - b.tokens / a.tokens)).toFixed(1)),
    byKind: {
      "single-hop": { baseline: tally("baseline", "single-hop"), memory: tally("memory", "single-hop") },
      "multi-hop": { baseline: tally("baseline", "multi-hop"), memory: tally("memory", "multi-hop") },
    },
    roleRefusal: {
      clientCanReadWorkingMemory: false,
      source: "lib/auth/roles.ts; tested in tests/security/role-routing.test.ts",
    },
    selfLearning: null as Record<string, unknown> | null,
    rows,
  };

  results.selfLearning = selfLearning;

  writeFileSync("proof/results.json", `${JSON.stringify(results, null, 2)}\n`);
  console.log(
    `\nbaseline ${a.correct}/${a.of} correct, ${a.tokens} tokens | memory ${b.correct}/${b.of} correct, ${b.tokens} tokens (${results.tokenReductionPct}% fewer)`,
  );
}

main().catch((error) => {
  console.error("Measurement failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
