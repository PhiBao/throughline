import { z } from "zod";
import { loadEnv } from "./load-env";
import { chatJson } from "../lib/agents/llm";

loadEnv();

const schema = z.object({
  items: z.array(z.object({ text: z.string(), type: z.enum(["fact", "goal", "signal"]) })),
});

async function main() {
  try {
    const { data, usage } = await chatJson({
      system: 'Return only JSON matching {"items":[{"text":string,"type":"fact"|"goal"|"signal"}]}.',
      user: "Notes: Maya worries about her mother's care costs. She wants to retire at 60. Her daughter starts college in 2031.",
      schema,
      maxTokens: 400,
    });
    console.log("PASS llm json", JSON.stringify(data));
    console.log(
      `PASS llm usage model=${usage.model} in=${usage.inputTokens} out=${usage.outputTokens} latency=${usage.latencyMs}ms`,
    );
  } catch (error) {
    console.log("FAIL llm:", error instanceof Error ? error.message : error);
    console.log("FALLBACK: start a local llama.cpp server on the RTX 3050 and set LLM_BASE_URL/LLM_MODEL.");
    process.exit(1);
  }
}

main();
