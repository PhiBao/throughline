# Throughline

**The client memory that makes every advisor meeting start where the last one ended.**

Independent financial advisors juggle 80-150 client households across a CRM, planning software, email, transcripts and their own memory. Facts survive; meaning does not. Throughline turns every client into a governed memory on [Meko](https://mekodata.ai): quiet signals resurface when they matter, four specialist agents prepare a cited brief, and the advisor alone decides what becomes shared team memory.

**Live app:** https://throughline-one-delta.vercel.app
**Built for:** ContextCon: Remember Everything (HackerEarth x YugabyteDB/Meko) - **Financial planning** track

## Try it in 60 seconds

1. Open the [live app](https://throughline-one-delta.vercel.app/practice) and pick **Maya Chen**.
2. On the **Brief** tab, press **Prepare review**. Four agents search her Meko datapack and propose items, each with its sources.
3. Press **Why this?** on any item to see the reasoning and every remembered source, then open the **Story** tab and the **Capture** flow to see the memory being governed.

## Proof

- **[The proof page](https://throughline-one-delta.vercel.app/proof)**: every claim with the artifact that backs it.
- **[`proof/results.json`](proof/results.json)**: blind context recovery on 12 exact-fact questions, same model and prompt, raw notes vs Throughline memory: **12/12 correct in both arms, 11,696 vs 8,252 input tokens (29.4% fewer)**.
- **[`proof/methodology.md`](proof/methodology.md)**: the method, the limits, and the recorded revision of two flawed questions.
- **The Audit tab** in any client: memory ledger, role matrix, and the agent runs behind the brief.

## What it is

- **Who it is for:** an independent RIA advisor with 80-150 households, 6-10 meetings a week, a CRM, a planning tool and an AI notetaker.
- **The problem:** client context is scattered and what matters is forgotten. The advisor's memory is the only place the whole story exists, and it does not survive a handoff, a vacation or a job change. AI notetakers capture words, not meaning.
- **The value:** the practice's memory compounds with every meeting. Meetings get faster and more personal, every recommendation explains itself, and memory is governed by roles and human approval.
- **Why now:** context engines make durable, searchable, shareable agent memory practical; advisors already use AI notetakers; compliance scrutiny of AI advice is rising.
- **The insight:** a financial plan is a snapshot; the relationship is a memory. Throughline turns that memory from a personal talent into a governed practice asset.

## User experience

- **First action:** open a client, or paste meeting notes.
- **Activation moment:** an old quiet signal surfaces in a new brief, cited: *"In March you noted she was worried about her mother's care costs. Today's long-term-care question is the same thread."*
- **Primary workflow:** client workspace -> *Prepare review* -> meeting -> *Capture notes* -> decide *Share with team / Keep private / Discard* -> plan update with an explanation -> client summary artifact.
- **Interaction model:** a ledger, not a chat. The advisor reads, confirms and decides; chat appears only as "why this?" on a specific item.
- **Memory that checks itself:** the conflict review finds two memories that cannot both be current (for example retire at 62 vs 60), asks the advisor, and retires the superseded one with its history kept.
- **Practice learning:** a de-identified lesson from one engagement can be promoted into firm knowledge after advisor review, and another client's agents then retrieve it.
- **Differentiation:** memory of meaning with provenance and human promotion, shared by every specialist agent and governed by role.

## Innovation

What becomes possible that was not before: a practice-wide, explainable memory that spans meetings, agents and roles. The novel part is not "AI" - it is a governed collective memory where every recommendation is traceable to what was remembered and who approved it, and where the client-visible layer is structurally separate from the team's.

## Hackathon relevance

- **Track:** Financial planning (Challenge 05, "The Planner That Remembers").
- **Special award targeted:** Best use of shared memory (human-curated promotion plus a decision-trace story).
- **Judging criteria:**
  - *Use of Meko (30%)*: datapacks, knowledge, memory, promotion, conversations, traces, artifacts, self-learning, roles, token tracking - see the map below.
  - *Impact and usefulness (25%)*: a documented advisor pain, a real workflow, synthetic data only.
  - *Technical execution (20%)*: typed end to end, pure plan engine with golden tests, security tests, deployed production build.
  - *Innovation (15%)*: two-tier sharing (team vs client), quote-validated extraction, gap replay loop.
  - *Presentation (10%)*: this README, two diagrams, the live app and the proof page.

### Meko integration map

| Meko primitive | Job in Throughline | Where |
|---|---|---|
| Datapacks, 3 tiers | Firm knowledge, per-client working memory, client-shared workspace | [`lib/memory/read.ts`](lib/memory/read.ts), [`lib/data/seed.ts`](lib/data/seed.ts) |
| Knowledge base | Firm planning/compliance standards and client documents | [`lib/data/fixtures.ts`](lib/data/fixtures.ts) (`firmDocuments`), [`lib/data/seed.ts`](lib/data/seed.ts) |
| Memory add/search | Client facts, signals, open loops, proposals | [`lib/meko/tools.ts`](lib/meko/tools.ts), [`lib/memory/extract.ts`](lib/memory/extract.ts), [`lib/memory/capture.ts`](lib/memory/capture.ts) |
| Learnings -> promotion | Advisor review queue, share / keep / discard | [`lib/memory/ledger.ts`](lib/memory/ledger.ts), [`app/api/decide/route.ts`](app/api/decide/route.ts) |
| Collective memory read | Promoted memory through the REST API | [`lib/meko/rest.ts`](lib/meko/rest.ts), [`lib/memory/read.ts`](lib/memory/read.ts) |
| Conversations and traces | One Meko conversation per agent run, with reasoning | [`lib/agents/orchestrator.ts`](lib/agents/orchestrator.ts), [`lib/meko/conversation.ts`](lib/meko/conversation.ts) |
| Artifacts | Briefs, plan versions, client summaries, the state ledger | [`lib/memory/state.ts`](lib/memory/state.ts), [`app/api/plan/route.ts`](app/api/plan/route.ts), [`app/api/client-summary/route.ts`](app/api/client-summary/route.ts) |
| Firm-level learning | A de-identified lesson promoted into the firm datapack and retrieved for other clients | [`lib/memory/firm.ts`](lib/memory/firm.ts), [`app/api/firm-lesson/route.ts`](app/api/firm-lesson/route.ts) |
| Conflict review | Contradiction detection, human resolution, retirement entry in the ledger | [`lib/memory/conflicts.ts`](lib/memory/conflicts.ts), [`app/api/conflicts/route.ts`](app/api/conflicts/route.ts) |
| Self-learning | Gap detection, missing fact, replay verification | [`app/api/gaps/route.ts`](app/api/gaps/route.ts), [`scripts/gap-demo.ts`](scripts/gap-demo.ts) |
| Token accounting | `track_token_usage` per agent run | [`lib/agents/orchestrator.ts`](lib/agents/orchestrator.ts) |
| Roles | Advisor / associate / compliance / client view | [`lib/auth/roles.ts`](lib/auth/roles.ts) |

## Provenance

- **Built during the event window** (Nov 7 2026 - Jan 17 2027), from an empty repository, by the founder directing an AI coding agent (SubQ Savant in OpenCode). Planning and specification documents live outside the repository in the founder's private discovery folder.
- **Reused:** Next.js, React, Tailwind CSS, the official MCP SDK, zod, Google Fonts, Meko (context layer) and the Nebius Token Factory model endpoint. No prior project-specific code, design or assets.
- **AI use:** the implementation was written by an AI agent under the founder's direction, with the plan, decisions and review gates recorded in the discovery notes.

## Architecture

![Architecture](docs/architecture.svg)

- **Frontend + backend:** one Next.js 16 app on Vercel, Node runtime. A backend is required because secrets, privileged promotion, multi-agent orchestration, server-side role rules and rate limiting cannot live in the browser.
- **Context layer:** Meko Cloud. The app owns **no database**; Meko is the durable store (memory, knowledge, conversations, artifacts) and read-only synthetic fixtures live in the repo.
- **Model:** one OpenAI-compatible endpoint (Nebius Token Factory, Qwen3-30B-A3B-Instruct). The model reasons; it never computes numbers.
- **Plan engine:** pure TypeScript with golden tests; the only source of figures.

![Memory lifecycle](docs/memory-lifecycle.svg)

Data flow for a brief: browser -> route handler (role check, validation, rate limit) -> orchestrator -> for each specialist: a Meko conversation, retrieval from the client datapack, one validated model call, reasoning stored back, token usage tracked -> merged brief -> artifact + state ledger in Meko.

## Running

Prerequisites: Node 22, pnpm 11, a Meko API key, an OpenAI-compatible model endpoint.

```bash
pnpm install
cp .env.example .env        # fill the values
pnpm seed                  # creates the demo datapacks and memory (idempotent)
pnpm dev
```

| Variable | Meaning |
|---|---|
| `MEKO_API_KEY` | Meko API key (server only) |
| `MEKO_MCP_URL` | Meko MCP endpoint, default `https://mcp.mekodata.ai/mcp` |
| `MEKO_API_BASE_URL` | Meko REST base, default `https://api.mekodata.ai/api/v1` |
| `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL` | One OpenAI-compatible model endpoint |
| `DEMO_REPLAY` | `1` serves cached agent output; memory reads stay live |

```bash
pnpm test        # unit + security tests (Vitest)
pnpm test:e2e    # one Playwright path
pnpm lint
pnpm typecheck
pnpm build
pnpm measure     # rewrites proof/results.json
pnpm verify      # lint + typecheck + unit tests + build
pnpm gap-demo    # the self-learning loop from the command line
```

## Demo

Deployed at https://throughline-one-delta.vercel.app. Try the Brief first, then Capture, then Plan. The seeded clients are Maya Chen (business owner, care costs, college), Robert & Lillian Okafor (near retirement, health scare, Denver move) and Daniel Reyes (new baby, job offer, student loans).

## Verification

| Status | What |
|---|---|
| Implemented, real | Meko memory writes and reads, `memory_promote`, quote-validated extraction, four-agent briefs, deterministic plan engine, trace-backed explanations, audit ledger, client summary publish, self-learning replay |
| Live | The production app and Meko Cloud |
| Externally verifiable | The public repo, the production URL, `proof/results.json`, the test suite |
| Simulated | Synthetic clients, meetings and documents; the benchmark dataset |
| Mocked | Meko is mocked in unit tests only; the shipped product calls it for real |
| Not real (disclosed) | The role switcher is a demo cookie, not authentication |
| Onchain | Not applicable |

## Security and reliability

Server-only secrets, a server-side role matrix enforced before every Meko call, validated untrusted content, rate limits and bounded agent loops. The full threat model and its limits are in [`SECURITY.md`](SECURITY.md) and [`docs/failure-matrix.md`](docs/failure-matrix.md).

## Limitations and roadmap

- **Demo authentication:** the role switcher is a cookie, not a login. A production build needs SSO and per-user datapack grants.
- **One measured client**, one run per question, exact-fact rubric. The token saving (29.4%) is smaller than Meko's large-datapack figures because this fixture is small.
- **Promoted memory is read through REST**: MCP search does not return it immediately; the knowledge-base index catches up asynchronously, so the app always reads the REST list for freshness (a measured Meko behaviour).
- **No direct YSQL/AMP access:** the Meko Free plan does not expose the datapack Postgres connection string through its API or portal UI (checked on two accounts, owner and maintainer), so the Postgres layer is exercised only through Meko's own storage; structured data is kept in knowledge-base documents and artifacts.
- **Free-plan artifacts** expire after 30 days without access.
- **Extraction is not perfect:** the model sometimes paraphrases instead of quoting, so those proposals are dropped and counted rather than stored.
- **Not built:** an "ask about this" chat, custodian integrations, real client data, trading or payments.
- **Roadmap:** advisor pilot with two or three RIAs, SSO and real grants, custodian and planning-tool connectors, an evaluation suite for extraction quality, and a multi-advisor firm memory.

*Synthetic data only. This is an illustration, not financial advice.*
