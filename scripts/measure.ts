import { writeFileSync } from "node:fs";
import { loadEnv } from "./load-env";
import { chat } from "../lib/agents/llm";
import { clientById } from "../lib/data/fixtures";
import { resolveDatapacks } from "../lib/memory/read";
import { restListPromotedMemories } from "../lib/meko/rest";
import { withMeko } from "../lib/meko/transport";
import { createConversation, searchKnowledge, searchMemory } from "../lib/meko/tools";

loadEnv();

type Question = { id: string; q: string; all?: string[]; anyOf?: string[] };

/** Ground truth written from the fixtures, before any run. */
const QUESTIONS: Question[] = [
  { id: "q01", q: "What is Maya's mother's name?", all: ["wei"] },
  { id: "q02", q: "Which two children does Maya have?", all: ["jun", "ada"] },
  { id: "q03", q: "What company did Maya found?", anyOf: ["meridian"] },
  { id: "q04", q: "What annual salary does Maya pay herself from the studio?", anyOf: ["180"] },
  { id: "q05", q: "What did Maya consider doing with the studio in October 2026?", anyOf: ["sell"] },
  { id: "q06", q: "Which child starts college in 2031?", anyOf: ["jun"] },
  { id: "q07", q: "What is the monthly quote for assisted living?", anyOf: ["7,200", "7200"] },
  { id: "q08", q: "What is the monthly quote for home care?", anyOf: ["5,400", "5400"] },
  { id: "q09", q: "How much per month are the care costs already?", anyOf: ["2,800", "2800"] },
  { id: "q10", q: "Who is the decision-maker and executor for her mother's affairs?", anyOf: ["maya"] },
  { id: "q11", q: "What did Maya decide about the 12-month cash reserve?", all: ["reserve"], anyOf: ["keep", "kept", "maintain"] },
  { id: "q12", q: "Which risk matters more to Maya: market risk or risk she cannot see?", anyOf: ["can't see", "cannot see", "can’t see", "invisible"] },
];

function grade(answer: string, question: Question): boolean {
  const text = answer.toLowerCase();
  const all = (question.all ?? []).every((token) => text.includes(token));
  const any = question.anyOf ? question.anyOf.some((token) => text.includes(token)) : true;
  return all && any;
}

const SYSTEM = `You answer questions about one client for a financial advisor.
Use only the material in the user message. Never guess.
If the answer is not in the material, answer exactly: unknown.
Answer in one short sentence, with the exact fact and no preamble.`;

async function answer(material: string, q: string) {
  const result = await chat(
    [
      { role: "system", content: SYSTEM },
      { role: "user", content: `MATERIAL:\n${material}\n\nQUESTION: ${q}` },
    ],
    200,
  );
  return { text: result.text.trim(), inputTokens: result.usage.inputTokens };
}

async function main() {
  const client = clientById("maya");
  if (!client) throw new Error("no maya fixture");
  const datapacks = await resolveDatapacks("maya");
  if (!datapacks.working) throw new Error("seed the datapacks first");

  const rawNotes = client.meetings
    .map((meeting) => `# ${meeting.date} - ${meeting.title}\n${meeting.notes}`)
    .join("\n\n");
  const rawDocuments = client.documents.map((doc) => `# ${doc.filename}\n${doc.content}`).join("\n\n");
  const rawMaterial = `${rawNotes}\n\n${rawDocuments}`;

  const promoted = await restListPromotedMemories(datapacks.working);
  const promotedText = promoted.map((row) => `- ${row.data}`).join("\n");

  const rows: {
    id: string;
    question: string;
    baseline: { correct: boolean; tokens: number; answer: string };
    memory: { correct: boolean; tokens: number; answer: string };
  }[] = [];

  await withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: datapacks.working as string,
      agentId: "measure-agent",
      title: "Proof measurement",
    });
    const ctx = { datapackId: datapacks.working as string, agentId: "measure-agent", conversationId };

    for (const question of QUESTIONS) {
      const baseline = await answer(rawMaterial, question.q);

      const memories = await searchMemory(mcp, ctx, question.q, 5);
      const docs = await searchKnowledge(mcp, ctx, question.q, 2);
      const memoryMaterial = [
        "Remembered client story:",
        promotedText,
        "Relevant memories:",
        ...memories.map((row) => `- ${row.memory}`),
        "Knowledge base:",
        ...docs.map((row) => `- ${String(row.chunk_text ?? "").slice(0, 500)}`),
      ].join("\n");
      const memory = await answer(memoryMaterial, question.q);

      rows.push({
        id: question.id,
        question: question.q,
        baseline: { correct: grade(baseline.text, question), tokens: baseline.inputTokens, answer: baseline.text },
        memory: { correct: grade(memory.text, question), tokens: memory.inputTokens, answer: memory.text },
      });
      console.log(
        `${question.id} baseline ${baseline.inputTokens}t ${grade(baseline.text, question) ? "ok" : "miss"} | memory ${memory.inputTokens}t ${grade(memory.text, question) ? "ok" : "miss"}`,
      );
    }
  });

  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const baselineTokens = sum(rows.map((row) => row.baseline.tokens));
  const memoryTokens = sum(rows.map((row) => row.memory.tokens));
  const baselineCorrect = rows.filter((row) => row.baseline.correct).length;
  const memoryCorrect = rows.filter((row) => row.memory.correct).length;

  const results = {
    date: new Date().toISOString(),
    client: "maya",
    model: process.env.LLM_MODEL ?? "Qwen/Qwen3-30B-A3B-Instruct-2507",
    questions: QUESTIONS.length,
    armA: {
      label: "baseline: every meeting note and document stuffed into the prompt",
      correct: baselineCorrect,
      inputTokens: baselineTokens,
      tokensPerQuestion: Math.round(baselineTokens / QUESTIONS.length),
    },
    armB: {
      label: "Throughline memory: promoted client memory + memory retrieval + knowledge base",
      correct: memoryCorrect,
      inputTokens: memoryTokens,
      tokensPerQuestion: Math.round(memoryTokens / QUESTIONS.length),
    },
    tokenReductionPct: Number((100 * (1 - memoryTokens / baselineTokens)).toFixed(1)),
    roleRefusal: {
      clientCanReadWorkingMemory: false,
      source: "lib/auth/roles.ts; tested in tests/security/role-routing.test.ts",
    },
    selfLearning: null as Record<string, unknown> | null,
    rows,
  };

  // Self-learning: record the datapack's current quality and one replay outcome.
  try {
    await withMeko(async (mcp) => {
      const conversationId = await createConversation(mcp, {
        datapackId: datapacks.working as string,
        agentId: "measure-agent",
        title: "Proof: self-learning",
      });
      const ctx = { datapackId: datapacks.working as string, agentId: "measure-agent", conversationId };
      const { selfLearningStatus, selfLearningVerify } = await import("../lib/meko/tools");
      const status = await selfLearningStatus(mcp, ctx, "14d");
      const example = status.todos.find((todo) => todo.id === "add_context")?.examples?.[0];
      const outcome = example ? await selfLearningVerify(mcp, ctx, example.log_id) : null;
      results.selfLearning = {
        qualityPct: status.quality.pct,
        searches: status.quality.searches,
        replayOutcome: outcome?.outcome ?? "no open example",
      };
    });
  } catch (error) {
    results.selfLearning = { error: error instanceof Error ? error.message : String(error) };
  }

  writeFileSync("proof/results.json", `${JSON.stringify(results, null, 2)}\n`);
  console.log(
    `\nbaseline ${baselineCorrect}/${QUESTIONS.length} correct, ${baselineTokens} tokens | memory ${memoryCorrect}/${QUESTIONS.length} correct, ${memoryTokens} tokens (${results.tokenReductionPct}% fewer)`,
  );
}

main().catch((error) => {
  console.error("Measurement failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
