import { withMeko } from "../meko/transport";
import { getArtifact, listAllPrivateMemories, putArtifact } from "../meko/tools";
import type { Brief } from "../types";
import { openReaderContext, resolveDatapacks } from "./read";
import { emptyState, readState, writeState } from "./state";

export async function loadLatestBrief(clientId: string): Promise<Brief | null> {
  const datapacks = await resolveDatapacks(clientId);
  if (!datapacks.working) return null;
  const ctx = await openReaderContext(datapacks.working, "Load latest brief");
  return withMeko(async (mcp) => {
    const rows = await listAllPrivateMemories(mcp, ctx);
    const { state } = await readState(mcp, ctx, clientId, rows);
    const latest = state?.briefs.at(-1);
    if (!latest) return null;
    const artifact = (await getArtifact(mcp, ctx, latest.artifactHash)) as { content_base64?: string } | undefined;
    if (!artifact?.content_base64) return null;
    return JSON.parse(Buffer.from(artifact.content_base64, "base64").toString("utf8")) as Brief;
  });
}

export async function persistBrief(clientId: string, brief: Brief): Promise<string> {
  const datapacks = await resolveDatapacks(clientId);
  if (!datapacks.working) throw new Error("no working datapack");
  const ctx = await openReaderContext(datapacks.working, "Persist brief");
  return withMeko(async (mcp) => {
    const rows = await listAllPrivateMemories(mcp, ctx);
    const { state, pointerId } = await readState(mcp, ctx, clientId, rows);
    const current = state ?? emptyState(clientId);
    const hash = await putArtifact(mcp, ctx, {
      filename: `brief-${Date.now()}.json`,
      contentBase64: Buffer.from(JSON.stringify(brief)).toString("base64"),
      contentType: "application/json",
    });
    current.briefs.push({ id: brief.preparedAt, artifactHash: hash, preparedAt: brief.preparedAt });
    await writeState(mcp, ctx, clientId, current, pointerId);
    return hash;
  });
}
