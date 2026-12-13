import { writeFileSync } from "node:fs";
import { loadEnv } from "./load-env";
import { requireEnv } from "../lib/env";
import { callMeko, withMeko } from "../lib/meko/transport";

loadEnv();

type DatapackList = {
  data?: { items?: { datapack_id: string; datapack_name: string }[] };
};

async function restDatapacks(): Promise<{ datapack_id: string; datapack_name: string }[]> {
  const base = process.env.MEKO_API_BASE_URL ?? "https://api.mekodata.ai/api/v1";
  const response = await fetch(`${base}/datapacks?limit=5`, {
    headers: {
      Authorization: `Bearer ${requireEnv("MEKO_API_KEY")}`,
      "User-Agent": "throughline-spike/0.1",
    },
  });
  if (!response.ok) throw new Error(`REST datapacks failed: ${response.status}`);
  const json = (await response.json()) as DatapackList;
  return json.data?.items ?? [];
}

async function main() {
  const ids: Record<string, unknown> = {};
  const datapacks = await restDatapacks();
  if (!datapacks.length) throw new Error("no datapacks on the account");
  const datapackId = datapacks[0].datapack_id;
  console.log(`PASS rest datapacks count=${datapacks.length} using=${datapacks[0].datapack_name}`);
  ids.datapack_id = datapackId;

  await withMeko(async (client) => {
    const agentId = "spike-agent";

    const conv = await callMeko<Record<string, unknown>>(client, "conversation_create", {
      agent_id: agentId,
      datapack_id: datapackId,
      title: "Throughline spike run",
      metadata: JSON.stringify({ kind: "spike" }),
    });
    if (!conv.ok) throw new Error(`conversation_create: ${conv.error?.detail}`);
    const conversationId = (conv.data?.id ?? (conv.data?.data as Record<string, unknown> | undefined)?.conversation_id) as string | undefined;
    if (!conversationId) throw new Error(`conversation_create returned no id: ${conv.raw.slice(0, 300)}`);
    ids.conversation_id = conversationId;
    console.log("PASS conversation_create");

    const base = { conversation_id: conversationId, agent_id: agentId, datapack_id: datapackId };

    const added = await callMeko(client, "memory_add", {
      ...base,
      text: "Spike finding: Throughline's visual direction is warm paper and evergreen ink, not a dark AI dashboard.",
      metadata: JSON.stringify({ kind: "spike" }),
    });
    if (!added.ok) throw new Error(`memory_add: ${added.error?.detail}`);
    ids.memory_add = added.raw.slice(0, 400);
    console.log("PASS memory_add");

    const search = await callMeko(client, "memory_search", {
      ...base,
      query: "What visual direction does Throughline use?",
      limit: 5,
    });
    if (!search.ok) throw new Error(`memory_search: ${search.error?.detail}`);
    console.log(`PASS memory_search results=${JSON.stringify(search.data).slice(0, 200)}`);

    const context = await callMeko(client, "context_search", {
      ...base,
      query: "Throughline visual direction",
      limit: 5,
    });
    if (!context.ok) throw new Error(`context_search: ${context.error?.detail}`);
    console.log(`PASS context_search ok=${context.ok}`);

    const turn = await callMeko(client, "conversation_add_message", {
      ...base,
      input: "What is Throughline's visual direction?",
      output: "Warm paper, evergreen ink, amber annotations; not a dark AI dashboard.",
      reasoning: "Retrieved the spike memory about the visual direction and answered from it.",
    });
    if (!turn.ok) throw new Error(`conversation_add_message: ${turn.error?.detail}`);
    console.log("PASS conversation_add_message");

    const content = Buffer.from("Throughline spike artifact\n").toString("base64");
    const put = await callMeko<Record<string, unknown>>(client, "artifact_put", {
      ...base,
      filename: "spike.txt",
      content_base64: content,
      content_type: "text/plain",
    });
    if (!put.ok) throw new Error(`artifact_put: ${put.error?.detail}`);
    const hash = (put.data?.content_hash ?? (put.data?.data as Record<string, unknown> | undefined)?.content_hash) as string | undefined;
    if (!hash) throw new Error(`artifact_put returned no hash: ${put.raw.slice(0, 300)}`);
    ids.artifact_hash = hash;
    console.log("PASS artifact_put");

    const got = await callMeko(client, "artifact_get", { ...base, content_hash: hash });
    if (!got.ok) throw new Error(`artifact_get: ${got.error?.detail}`);
    console.log("PASS artifact_get");
  });

  writeFileSync("docs/spike.md", spikeDoc(ids));
  console.log("PASS wrote docs/spike.md");
}

function spikeDoc(ids: Record<string, unknown>): string {
  return `# Spike results

Live Meko MCP smoke test, run ${new Date().toISOString()}.

All eight operations passed: conversation_create, memory_add, memory_search, context_search,
conversation_add_message, artifact_put, artifact_get, REST datapack list.

IDs are not secrets; they identify the test run inside the default datapack.

\`\`\`json
${JSON.stringify(ids, null, 2)}
\`\`\`

The LLM smoke test is separate (\`pnpm verify:llm\`). The chosen model is
\`Qwen/Qwen3-30B-A3B-Instruct-2507\` on Nebius Token Factory: it returned valid schema JSON in
about 2.3s, while \`zai-org/GLM-5.3-Flash\` spent its whole token budget on reasoning.
`;
}

main().catch((error) => {
  console.error("FAIL meko spike:", error instanceof Error ? error.message : error);
  process.exit(1);
});
