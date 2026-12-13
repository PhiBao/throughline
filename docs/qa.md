# Judge Q&A

Answers describe what was actually built.

**What is it, in one sentence, and who is it for?**
Throughline is the client memory that makes every advisor meeting start where the last one ended. It is for an independent financial advisor with 80-150 client households who runs several meetings a week across a CRM, a planning tool and an AI notetaker.

**What did you build during the hackathon, and what did you reuse?**
Built during the event window from an empty repository: the product, the four-agent brief pipeline, the memory design (proposal -> private -> promoted), the client view, the plan engine and its explanations, the audit ledger, the self-learning loop, the UI, the tests and the proof harness. Reused: Next.js, React, Tailwind, the official MCP SDK, zod, Google Fonts, Meko as the context layer, and one hosted model endpoint.

**How does it use Meko, and why is that integration necessary?**
Meko is the product's memory and governance layer, not a wrapper. Datapacks are the isolation unit (firm knowledge, per-client working memory, client-shared memory). Memories hold what was learned; promotion is the human review step; conversations carry every agent's reasoning; artifacts version briefs, plans and summaries; the REST promoted-memory list feeds agents because MCP search does not return promoted memory; self-learning turns a weak search into a concrete missing fact and verifies the fix. Without it we would have to rebuild a memory store, a retrieval ranker and an audit trail, and lose the whole governance story.

**What breaks first at scale, or what is the biggest known weakness?**
Extraction quality and trust: a model can propose a plausible memory the advisor did not mean. We mitigate with exact-quote validation, a human decision on every proposal, and an editable text before promotion. Scale also strains Meko quota and the one-client benchmark: we measure one client with 12 questions, not a fleet.

**Why you?**
We bring product taste and full-stack agent execution. The honest gap is domain experience with advisors, which is why the plan includes advisor validation and why the product never pretends to give advice.

**What happens after the hackathon?**
Pilot with two or three RIAs, replace the demo role switcher with SSO and real datapack grants, add custodian and planning-tool connectors, and grow the evaluation set for extraction quality.

**Is the role switcher real authentication?**
No, and the README says so. It is a demo cookie so a judge can see every role in seconds. Authorization is enforced server-side on every route, but a production build needs real identity.

**What is real vs simulated?**
Real: Meko memory reads and writes, promotion, agent conversations, briefs, plan math, explanations, publishing. Simulated: the three clients, their meetings and documents, and the benchmark data. Mocked: Meko only inside unit tests.

**Why should the client trust what it sees?**
It cannot see anything else: the client view is only ever given the shared datapack, and a request for anything else is refused before Meko is called (tested).

**What would you do with more time?**
Real authentication, more clients and a larger blind benchmark, advisor pilots, a memory-conflict workflow for when two memories disagree, and a client-side "ask about this" that stays on the ledger interaction.
