"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { ErrorState } from "@/components/system/ErrorState";
import { Skeleton } from "@/components/system/Skeleton";

export function FirmLessonPanel({ clientId }: { clientId: string }) {
  const [title, setTitle] = useState("");
  const [lesson, setLesson] = useState("");
  const [flagged, setFlagged] = useState<string[]>([]);
  const [running, setRunning] = useState<"draft" | "approve" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<string | null>(null);

  async function post(body: Record<string, unknown>) {
    const response = await fetch("/api/firm-lesson", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await response.json()) as Record<string, unknown> & { error?: string };
    if (!response.ok) throw new Error(json.error ?? `Request failed (${response.status}).`);
    return json;
  }

  async function draft() {
    setRunning("draft");
    setError(null);
    setOutcome(null);
    try {
      const json = await post({ action: "draft", clientId });
      setTitle(String(json.title ?? ""));
      setLesson(String(json.lesson ?? ""));
      setFlagged((json.flagged as string[] | undefined) ?? []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Draft failed.");
    } finally {
      setRunning(null);
    }
  }

  async function approve() {
    setRunning("approve");
    setError(null);
    try {
      await post({ action: "approve", clientId, title, lesson });
      setOutcome("Added to firm knowledge. Other clients' agents can retrieve it.");
      setTitle("");
      setLesson("");
      setFlagged([]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Approve failed.");
    } finally {
      setRunning(null);
    }
  }

  return (
    <section className="mt-10 border-t border-line pt-4" aria-labelledby="firm-lesson-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="firm-lesson-title" className="micro text-ink-faint">
            Practice learning
          </h2>
          <p className="small mt-1 max-w-[70ch] text-ink-muted">
            Turn this engagement into a de-identified lesson the whole firm&apos;s agents can use. You
            review the wording before anything leaves this client&apos;s workspace.
          </p>
        </div>
        <Button variant="secondary" onClick={draft} disabled={running !== null}>
          {running === "draft" ? "Drafting…" : "Draft from shared memory"}
        </Button>
      </div>

      {running === "draft" ? (
        <div className="mt-4 max-w-[540px]">
          <Skeleton lines={3} />
        </div>
      ) : null}
      {error ? (
        <div className="mt-4">
          <ErrorState detail={error} />
        </div>
      ) : null}
      {outcome ? (
        <p className="mt-3 border-l-2 border-evergreen pl-3 text-[13px]" role="status">
          {outcome}
        </p>
      ) : null}

      {title || lesson ? (
        <div className="mt-4 max-w-[720px]">
          <label htmlFor="firm-title" className="micro text-ink-faint">
            Title
          </label>
          <input
            id="firm-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 w-full rounded-[3px] border border-line bg-paper-raised px-2 py-1.5 text-[14px] focus:border-evergreen focus:outline-none"
          />
          <label htmlFor="firm-lesson" className="micro mt-3 block text-ink-faint">
            Lesson
          </label>
          <textarea
            id="firm-lesson"
            value={lesson}
            onChange={(event) => setLesson(event.target.value)}
            rows={4}
            className="mt-1 w-full resize-y rounded-[3px] border border-line bg-paper-raised px-2 py-1.5 text-[13px] leading-5 focus:border-evergreen focus:outline-none"
          />
          {flagged.length ? (
            <p className="mt-2 border-l-2 border-clay pl-3 text-[13px] text-clay">
              This draft still mentions identifying terms ({flagged.join(", ")}). Edit it before approving.
            </p>
          ) : null}
          <Button className="mt-3" onClick={approve} disabled={running !== null || flagged.length > 0 || lesson.length < 30}>
            {running === "approve" ? "Promoting…" : "Add to firm knowledge"}
          </Button>
        </div>
      ) : null}
    </section>
  );
}
