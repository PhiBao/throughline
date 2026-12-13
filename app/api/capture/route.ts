import { z } from "zod";
import { canWrite } from "@/lib/auth/roles";
import { currentRole } from "@/lib/auth/session";
import { clientById } from "@/lib/data/fixtures";
import { captureNotes } from "@/lib/memory/capture";
import { resolveDatapacks } from "@/lib/memory/read";
import { withMeko } from "@/lib/meko/transport";
import { clientIp, MAX_NOTES_CHARS, rateLimit } from "@/lib/security/limits";

export const maxDuration = 60;

const BodySchema = z.object({
  clientId: z.string().min(1).max(40),
  notes: z.string().min(20).max(MAX_NOTES_CHARS),
});

export async function POST(request: Request) {
  const role = await currentRole();
  if (!canWrite(role, "working")) {
    return Response.json({ error: "This view cannot add to working memory." }, { status: 403 });
  }
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json(
      { error: `Send 20 to ${MAX_NOTES_CHARS} characters of notes.` },
      { status: 400 },
    );
  }
  const client = clientById(parsed.data.clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!rateLimit(`capture:${clientIp(request)}`, 6, 60_000)) {
    return Response.json({ error: "Too many captures. Wait a minute." }, { status: 429 });
  }
  const datapacks = await resolveDatapacks(client.id);
  if (!datapacks.working) {
    return Response.json({ error: "The demo datapacks are not seeded yet." }, { status: 503 });
  }
  try {
    const result = await withMeko((mcp) => captureNotes(mcp, client, parsed.data.notes, datapacks.working as string));
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Capture failed." },
      { status: 502 },
    );
  }
}
