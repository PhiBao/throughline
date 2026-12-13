"use client";

import { useState } from "react";
import { Button } from "@/components/system/Button";
import { Drawer } from "@/components/system/Drawer";
import { EmptyState } from "@/components/system/EmptyState";
import { ErrorState } from "@/components/system/ErrorState";
import { Meter } from "@/components/system/Meter";
import { Rule } from "@/components/system/Rule";
import { Skeleton } from "@/components/system/Skeleton";
import { SourceChip } from "@/components/system/SourceChip";
import { Tabs } from "@/components/system/Tabs";
import { Tag } from "@/components/system/Tag";

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="py-8">
      <Rule label={label} />
      <div className="mt-5 flex flex-wrap items-start gap-4">{children}</div>
    </section>
  );
}

export default function Styleguide() {
  const [open, setOpen] = useState(false);
  return (
    <main className="mx-auto max-w-[1080px] px-6 py-10">
      <h1 className="display-l text-evergreen-deep">Throughline system</h1>
      <p className="small mt-2 text-ink-muted">Every primitive on paper, at every state.</p>

      <Section label="type">
        <div className="w-full">
          <p className="display-xl">Display XL - The quiet ledger</p>
          <p className="display-l mt-3">Display L - Maya Chen</p>
          <p className="title mt-3">Title - Prepared for Tuesday&apos;s review</p>
          <p className="mt-3 max-w-[58ch]">
            Body - In March you noted she was worried about her mother&apos;s care costs. Today&apos;s
            long-term-care question is the same thread.
          </p>
          <p className="small mt-2 text-ink-muted">Small - Prepared at 14:02 by 4 agents, 12 sources.</p>
          <p className="micro mt-2 text-ink-faint">Micro label - collective memory</p>
          <p className="mono mt-2 text-ink-muted">mono - mem_f8f72098 · 2,140 tokens</p>
        </div>
      </Section>

      <Section label="buttons">
        <Button>Share with team</Button>
        <Button variant="secondary">Keep private</Button>
        <Button variant="tertiary">Why this?</Button>
        <Button disabled>Preparing…</Button>
      </Section>

      <Section label="tags and chips">
        <Tag dot="signal">Signal</Tag>
        <Tag dot="goal">Goal</Tag>
        <Tag dot="decision">Decision</Tag>
        <Tag dot="event">Event</Tag>
        <Tag dot="open">Open loop</Tag>
        <Tag dot="shared">Shared</Tag>
        <Tag dot="private">Private</Tag>
        <SourceChip id="f8f72098-e546-44cc-ac93-277d9a35e54e" kind="memory" />
        <SourceChip id="plan-2026-maya.pdf" kind="document" />
        <SourceChip id="a10dada461778eb6" kind="artifact" />
      </Section>

      <Section label="meter">
        <Meter value={1} label="low" />
        <Meter value={2} label="medium" />
        <Meter value={3} label="high" />
      </Section>

      <Section label="tabs">
        <div className="w-full">
          <Tabs
            tabs={[
              { id: "brief", label: "Brief" },
              { id: "story", label: "Story" },
              { id: "plan", label: "Plan" },
              { id: "audit", label: "Audit" },
            ]}
            active="story"
            hrefFor={(id) => `#${id}`}
          />
        </div>
      </Section>

      <Section label="states">
        <div className="w-full max-w-[420px]">
          <Skeleton lines={3} />
        </div>
        <EmptyState title="Nothing remembered yet.">
          Capture the first meeting and Throughline will keep what matters.
          <div className="mt-3">
            <Button variant="secondary">Capture meeting</Button>
          </div>
        </EmptyState>
        <ErrorState
          detail="Meko did not answer. Your memory is safe; try again in a moment."
          retry={<Button variant="secondary">Retry</Button>}
        />
      </Section>

      <Section label="drawer">
        <Button onClick={() => setOpen(true)}>Open explain drawer</Button>
        <Drawer open={open} onClose={() => setOpen(false)} title="Why this recommendation?">
          <p className="text-[13px] leading-5 text-ink-muted">
            The Planning agent used three remembered items and one document. Each source below is
            stored in Meko and resolves to its original text.
          </p>
          <div className="mt-4 space-y-3">
            <div className="border-l border-line pl-4">
              <Tag dot="signal">Signal · March 4</Tag>
              <p className="mt-1 text-[13px] leading-5">
                Worried about her mother&apos;s care costs; wants to keep a cash cushion.
              </p>
              <div className="mt-1 flex gap-2">
                <SourceChip id="f8f72098-e546-44cc-ac93-277d9a35e54e" kind="memory" />
              </div>
            </div>
          </div>
        </Drawer>
      </Section>
    </main>
  );
}
