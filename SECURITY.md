# Security and reliability

## Trust boundaries

```
browser  --(no secrets)-->  Next.js server  --(API keys)-->  Meko Cloud
                                  |
                                  +--(API key)-->  LLM endpoint
```

- All Meko and LLM credentials live in server environment variables. Nothing secret is exposed to the browser.
- Every route reads the role from an HttpOnly-free demo cookie and checks the role matrix **before** any external call.
- Datapack ids are resolved server-side from `clientId`; the browser never supplies a datapack id.

## Authentication is demo-only

There is no real sign-in. A cookie switcher (`tl_role`) selects one of four demo roles. This is deliberate and disclosed: authentication is not the product thesis, and the demo must let a judge see every role in seconds. A production deployment would replace it with SSO and per-user datapack grants. Judges should treat role separation as an application-level demonstration, not a security boundary they can trust against a hostile browser user.

## Authorization

`lib/auth/roles.ts` is the single matrix:

| Role | Firm knowledge | Client working memory | Client shared memory |
|---|---|---|---|
| Advisor | read + write | read + write | read + write |
| Associate | read | read + write | read |
| Compliance | read | read | read |
| Client view | - | refused | read |

Refusals happen in the route handler before Meko is contacted (tested for six routes in `tests/security/role-routing.test.ts`, plus a live 403 check). Only an advisor can promote memory or publish a client summary.

## Untrusted content and prompt injection

Meeting notes and documents are untrusted. Defenses:
- Agents have no write tools. They can only read memory and return structured JSON.
- All structured output is validated with zod; citations are checked against the exact set of retrieved sources, and unknown ids are dropped (`tests/unit/orchestrator.test.ts`).
- Extracted memories must quote the notes exactly, so an injected "remember this" with no quote is dropped (`tests/security/prompt-injection.test.ts`).
- Notes are wrapped in explicit delimiters, and every system prompt says that evidence is data, not instructions.
- Promotion happens only after an explicit advisor click on a stored proposal, never from model output.

## Secrets

- `.env` is gitignored; `.env.example` lists names only.
- Keys are never logged, never sent to the browser, and never written to discovery notes or the README.
- A scan of the tracked tree for key patterns returns nothing.

## Data

All client data is synthetic: invented people, numbers and documents. No real personal or health data is used. The interface carries disclaimers that it is not financial or clinical advice.

## Abuse cases and limits

- Body size and string length caps on every route (zod).
- In-process per-IP rate limits on the expensive routes (brief, capture, decide, plan, gaps, summary).
- Agent retrieval is capped (queries per agent, results per query) to bound cost.
- No arbitrary URL fetching from user input; the only fixed external endpoints are Meko and the configured LLM.
- No payments, wallets or money movement exist in the product.

## Dependency risk

`pnpm audit --audit-level=high`: no known vulnerabilities at build time. Dependencies are limited to Next.js, React, the MCP SDK, zod and test tooling.

## Known risks

- The demo cookie is not authentication (above).
- Serverless instances each hold their own rate-limit window.
- LLM output can be wrong; every number shown to a user comes from the deterministic engine, and every recommendation requires a human decision.
- Meko quota limits can interrupt a long demo; the UI names the meter and never fakes success.

## Reporting

Open an issue on the public repository with steps to reproduce. Do not include real personal data.
