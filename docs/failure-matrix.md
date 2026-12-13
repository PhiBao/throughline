# Failure matrix

Every external dependency has a designed state. Simulation flags exist only when `NODE_ENV !== "production"` (`lib/security/flags.ts`).

| Failure | What the user sees | Where | How verified |
|---|---|---|---|
| Meko unreachable | Client error page: "That did not come back", detail, Try again. Nothing is lost because memory lives in Meko | `app/(product)/error.tsx`, `app/(product)/client/[id]/error.tsx` | `SIM_MEKO_DOWN=1 pnpm dev`, open /practice |
| Meko quota reached | The tool error names the meter; the action stays retryable and no success is faked | `lib/meko/transport.ts` (`FREE_TIER_LIMIT`), ErrorState in each panel | `SIM_QUOTA=1 pnpm dev`, run a brief |
| LLM down or timeout | One retry, then the agent section reports "This agent did not finish: …" while other sections stay | `lib/agents/llm.ts`, `BriefSectionView` | `SIM_LLM_DOWN=1 pnpm dev`, prepare a brief |
| Indexing in progress | Documents tab shows Meko's own status (`processing`, `queued`) and explains that the file is not searchable yet | `components/documents/DocumentsTab.tsx` | Upload a file, open the Documents tab |
| Empty memory | "Nothing remembered yet." with the next action | `Timeline`, capture page | A fresh datapack or filter with no matches |
| Invalid extraction | The proposal is dropped and the count is shown: "N items were dropped because the notes did not support an exact quote" | `CapturePanel`, `lib/memory/extract.ts` | Unit test `extract.test.ts` |
| Unauthorised datapack | 403 before any Meko call | `app/api/*/route.ts`, `lib/auth/roles.ts` | `curl` with `cookie: tl_role=client` (403 verified), unit tests |
| Unknown client | 404 page | `notFound()` in the client page | /client/nope |
| No brief yet | The explainer block with the Prepare button | `BriefPanel` | Open ?tab=brief on a fresh client |
| No published summary | "Your advisor has not shared anything yet." | client view | Open the client view as client |
| Rate limit | "Too many runs. Wait a minute." | `lib/security/limits.ts` | More than 6 prepare calls in a minute |

What is not covered: a long-running job that survives a serverless timeout (runs are bounded to fit), and per-tenant rate limits (single demo account).
