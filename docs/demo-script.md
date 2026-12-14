# Demo script (4 minutes)

Production: https://throughline-one-delta.vercel.app · seeded with 3 synthetic clients.

| Time | On screen | Say / do |
|---|---|---|
| 0:00-0:10 | `/practice` | "Throughline is the client memory that makes every advisor meeting start where the last one ended." |
| 0:10-0:50 | Maya Chen -> **Story** | "This is Maya. Three meetings. Twenty-one things remembered - each one read live from her Meko datapack, not a mock." Point at the amber signal from March: *"worried about her mother's care costs"*. Open **Source**: the exact quote. |
| 0:50-1:40 | **Brief** -> Prepare review | "Four specialist agents - Relationship, Planning, Tax, Risk - each run in its own Meko conversation." While it runs, name them. When done: "The care signal from March is now attached to today's long-term-care question." Open **Why this?**: reasoning + the memories it used. Close. |
| 1:40-2:20 | **Capture** | Paste the prepared notes. Extract. "Ten proposals, every quote checked against the notes - anything unsupported is dropped." Edit one. Press **Share with team** on one: "That is a real `memory_promote`." Show the line: *N shared · collective memory now N*. |
| 2:20-2:50 | **Audit** | "The ledger: who proposed, who decided, where it went. And the client view is refused this whole datapack." Point at the role matrix. |
| 2:50-3:25 | **Plan** | Select "A parent needs full-time care": the funded ratio moves. "The numbers are a deterministic engine." Press **Explain this projection**: "The agent explains, and cites memories - it never computes." |
| 3:25-3:50 | Role -> **Client view** | "Same client, different door. She sees only what was deliberately published." Open the client view. |
| 3:50-4:00 | `/proof` | "Twelve blind questions, twelve correct in both arms, 29% fewer tokens, and every claim here has an artifact." Close with the identity line. |

## Optional beats if the demo is running fast

- **Memory conflicts** (Brief tab): Check memory -> the retirement-age contradiction -> Keep one -> the ledger shows `retired` and the story strikes the old memory.
- **Practice learning** (Audit tab): draft a de-identified lesson -> approve -> it is now firm knowledge another client's brief can cite.

## Before the demo (checklist)

1. `curl https://throughline-one-delta.vercel.app/api/health` -> meko ok, llm configured.
2. Run one prepare on Maya and leave the brief loaded (also populates the replay cache).
3. Have the capture notes ready to paste (`docs/demo-notes.md`).
- Do not upload documents live (indexing lag).
- Keep the proof page open in another tab.

## Reliable path and failure controls

| Failure | Control |
|---|---|
| Model slow or down | Set `DEMO_REPLAY=1` in Vercel (or redeploy with it) -> Prepare streams the last persisted brief; memory reads still live |
| Meko quota | The UI names the meter; fall back to the Story tab (reads only) and the proof page |
| Capture extraction fails | The previously captured proposals are still on the page; decide on one of them |
| Plan explanation fails | The chart and numbers still update; say the model is unavailable and continue |
| Network | Local run: `pnpm start` with the same `.env` as a fallback |

## Rehearsal log

Measured on production, 2026-12-13 (see `docs/qa.md` for the exact command results):

| Step | Time |
|---|---|
| Brief, live (4 agents) | 21.5 s |
| Brief, replay (`DEMO_REPLAY=1`) | 7.5 s, no model call |
| Capture (10 extracted, 6 kept, 4 dropped for unsupported quotes) | 17.8 s |
| Keep private / share (promote) | 6.4 s |
| Plan explanation | 13.5 s (44.7 s before the output was tightened) |
| Client view load | 1.3 s |
| Health | 1.4 s |

Total waiting time is about a minute, so the 4-minute slot is dominated by narration, with margin for one slow call. The rehearsal also found two real bugs: a capture that failed on one invalid enum from the model (now coerced and counted as a note) and the 45-second plan explanation (now capped to 3 sentences and 900 tokens).
