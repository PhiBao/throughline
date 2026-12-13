import Link from "next/link";
import { notFound } from "next/navigation";
import { CapturePanel } from "@/components/capture/CapturePanel";
import { readWorkspace } from "@/lib/memory/read";

export default async function CapturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workspace = await readWorkspace(id);
  if (!workspace) notFound();
  const pending = (workspace.state?.proposals ?? []).filter((proposal) => proposal.memoryId);
  return (
    <main className="mx-auto max-w-[1200px] px-6 py-8">
      <Link href={`/client/${id}`} className="small text-ink-muted no-underline hover:text-ink">
        ← {workspace.client.name}
      </Link>
      <h1 className="display-l mt-1 text-evergreen-deep">Capture a meeting</h1>
      <p className="small mt-1 max-w-[70ch] text-ink-muted">
        Everything extracted is stored privately first. Nothing reaches shared client memory until you
        decide.
      </p>
      <CapturePanel clientId={id} initialProposals={pending} />
    </main>
  );
}
