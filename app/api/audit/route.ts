import { currentRole } from "@/lib/auth/session";
import { allowedDatapackKinds, canRead } from "@/lib/auth/roles";
import { readWorkspace } from "@/lib/memory/read";
import { clientById } from "@/lib/data/fixtures";

export const maxDuration = 30;

export async function GET(request: Request) {
  const role = await currentRole();
  const clientId = new URL(request.url).searchParams.get("clientId") ?? "";
  const client = clientById(clientId);
  if (!client) return Response.json({ error: "Unknown client." }, { status: 404 });
  if (!canRead(role, "working")) {
    return Response.json({ error: "This view cannot read working memory." }, { status: 403 });
  }
  const workspace = await readWorkspace(clientId);
  if (!workspace) return Response.json({ error: "Unknown client." }, { status: 404 });
  return Response.json({
    audit: workspace.state?.audit ?? [],
    role,
    allowed: allowedDatapackKinds(role),
    runs: (workspace.state?.briefs ?? []).map((brief) => ({
      id: brief.id,
      preparedAt: brief.preparedAt,
      artifactHash: brief.artifactHash,
    })),
  });
}
