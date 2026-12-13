"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { Rule } from "@/components/system/Rule";

export function ClientViewPanel({
  clientId,
  initialPublished,
}: {
  clientId: string;
  initialPublished: { id: string; text: string; createdAt?: string }[];
}) {
  const [markdown, setMarkdown] = useState("");
  const [published, setPublished] = useState(initialPublished);
  const [running, setRunning] = useState<"draft" | "publish" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function call(action: "draft" | "publish") {
    setRunning(action);
    setError(null);
    try {
      const response = await fetch("/api/client-summary", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(action === "draft" ? { clientId, action } : { clientId, action, markdown }),
      });
      const json = (await response.json()) as {
        markdown?: string;
        published?: boolean;
        artifactHash?: string;
        error?: string;
        sources?: number;
      };
      if (!response.ok) throw new Error(json.error ?? `Request failed (${response.status}).`);
      if (action === "draft") setMarkdown(json.markdown ?? "");
      if (action === "publish") {
        setPublished((current) => [...current, { id: json.artifactHash ?? String(Date.now()), text: markdown }]);
        setMarkdown("");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Request failed.");
    } finally {
      setRunning(null);
    }
  }

  return (
    <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
      <section>
        <h2 className="micro text-ink-faint">Published to the client workspace</h2>
        {published.length ? (
          published.map((item) => (
            <article key={item.id} className="mt-3 border-b border-line pb-4">
              <p className="mono text-ink-faint">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "just now"}</p>
              <p className="mt-1 whitespace-pre-line text-[14px] leading-6">{item.text}</p>
            </article>
          ))
        ) : (
          <p className="mt-3 text-[13px] text-ink-muted">Nothing published yet.</p>
        )}
        <p className="small mt-6 max-w-[60ch] text-ink-faint">
          The client view reads only the shared datapack. Drafts can use team memory, but nothing reaches
          the client until you publish it here.
        </p>
      </section>

      <aside className="border-t border-line pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <h2 className="micro text-ink-faint">Advisor controls</h2>
        <Button variant="secondary" className="mt-3" onClick={() => call("draft")} disabled={running !== null}>
          {running === "draft" ? "Drafting…" : "Draft from memory"}
        </Button>
        <textarea
          value={markdown}
          onChange={(event) => setMarkdown(event.target.value)}
          rows={14}
          placeholder="The draft appears here. Edit it before publishing."
          className="mt-3 w-full resize-y rounded-[3px] border border-line bg-paper-raised p-3 text-[13px] leading-5 focus:border-evergreen focus:outline-none"
        />
        <Button className="mt-2" onClick={() => call("publish")} disabled={running !== null || markdown.trim().length < 20}>
          {running === "publish" ? "Publishing…" : "Publish to client"}
        </Button>
        {error ? (
          <div className="mt-3">
            <ErrorState detail={error} />
          </div>
        ) : null}
        <Rule className="mt-6" />
        <p className="small mt-3 text-ink-muted">
          Publishing writes the summary as a memory and an artifact in the shared datapack.
        </p>
      </aside>
    </div>
  );
}
