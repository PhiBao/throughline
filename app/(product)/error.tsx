"use client";

import { ErrorState } from "@/components/system/ErrorState";
import { Button } from "@/components/system/Button";

export default function ProductError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-[720px] px-6 py-16">
      <h1 className="display-l text-evergreen-deep">That did not come back</h1>
      <p className="mt-2 max-w-[60ch] text-ink-muted">
        Throughline could not reach its context layer. Nothing was lost: memory lives in Meko, not in this
        page.
      </p>
      <div className="mt-6">
        <ErrorState detail={error.message} retry={<Button onClick={reset}>Try again</Button>} />
      </div>
    </main>
  );
}
