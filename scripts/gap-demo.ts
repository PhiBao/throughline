import { loadEnv } from "../lib/env";
import { withMeko } from "../lib/meko/transport";
import { addMemory, createConversation, selfLearningStatus, selfLearningVerify } from "../lib/meko/tools";
import { resolveDatapacks } from "../lib/memory/read";

loadEnv();

/**
 * Shows the self-learning loop: read the datapack's weak searches, add the
 * missing context, replay one search and report the outcome honestly.
 */
async function main() {
  const datapacks = await resolveDatapacks("maya");
  if (!datapacks.working) throw new Error("seed the datapacks first");
  await withMeko(async (mcp) => {
    const conversationId = await createConversation(mcp, {
      datapackId: datapacks.working as string,
      agentId: "gap-agent",
      title: "Self-learning gap demo",
    });
    const ctx = { datapackId: datapacks.working as string, agentId: "gap-agent", conversationId };

    const status = await selfLearningStatus(mcp, ctx, "14d");
    console.log(`quality before: ${status.quality.pct}% of ${status.quality.searches} searches high`);
    const todo = status.todos.find((item) => item.id === "add_context" && item.state === "todo");
    const example = todo?.examples?.[0];
    if (!example) {
      console.log("no weak search to fix right now");
      return;
    }
    console.log(`weak search: "${example.label.slice(0, 90)}" (${example.detail})`);

    const fact =
      "Maya's household: husband Alex Mercer, children Jun (14) and Ada (9), and her mother Wei-Lin (74), who moved in with them in April 2026.";
    await addMemory(mcp, ctx, fact, { kind: "gap-fill", clientId: "maya", source: "gap-demo" });
    console.log("added the missing fact");

    const verify = await selfLearningVerify(mcp, ctx, example.log_id);
    console.log(`verify outcome: ${verify.outcome}`);
    console.log(JSON.stringify(verify).slice(0, 600));
  });
}

main().catch((error) => {
  console.error("Gap demo failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
