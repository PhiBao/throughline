"use client";

import { ErrorState } from "@/components/system/ErrorState";
import { Button } from "@/components/system/Button";

export default function ClientError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-[720px] px-6 py-16">
      <h1 className="title text-evergreen-deep">This client page did not load</h1>
      <div className="mt-4">
        <ErrorState detail={error.message} retry={<Button onClick={reset}>Try again</Button>} />
      </div>
    </main>
  );
}
