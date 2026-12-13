export const dynamic = "force-dynamic";

/**
 * Read-only health check for the access check: reports reachability, never secrets.
 */
export async function GET() {
  const base = process.env.MEKO_API_BASE_URL ?? "https://api.mekodata.ai/api/v1";
  let meko: "ok" | "unreachable" = "unreachable";
  try {
    const response = await fetch(`${base}/health`, {
      headers: { "User-Agent": "throughline/0.1" },
      signal: AbortSignal.timeout(5000),
    });
    meko = response.ok ? "ok" : "unreachable";
  } catch {
    meko = "unreachable";
  }
  const llm = process.env.LLM_API_KEY || process.env.TOKENFACTORY_API_KEY ? "configured" : "missing";
  return Response.json(
    {
      app: "throughline",
      meko,
      llm,
      memoryKey: process.env.MEKO_API_KEY ? "configured" : "missing",
      time: new Date().toISOString(),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
