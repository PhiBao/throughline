# Measurement methodology

Run: `pnpm measure` (writes `proof/results.json`). All data is synthetic.

## What is measured (v2)

- **20 questions** about Maya Chen: 12 single-hop and 8 multi-hop, with ground truth written from the fixtures.
- **2 runs per question per arm.** Same model (`Qwen/Qwen3-30B-A3B-Instruct-2507` on Nebius Token Factory), same system prompt, same 220-token answer cap.
- **Arm A (baseline):** every client's meeting notes and documents stuffed into the prompt - the material an advisor actually has.
- **Arm B (Throughline):** the question's client datapack only: promoted client memory, `memory_search` top 5, `knowledgebase_search` top 2.
- **Grading:** deterministic. Each question lists groups of tokens; every group must have at least one match in the lowercased answer. No LLM judge.
- Tokens are the provider's `prompt_tokens`, summed per arm.

## Results

| Arm | Correct | Input tokens | Tokens / run |
|---|---|---|---|
| A - all clients' notes and documents | 38 / 40 | 97,068 | 2,427 |
| B - Throughline memory | 38 / 40 | 27,132 | 678 |

**72% fewer input tokens at the same correctness.** Single-hop: 24/24 both. Multi-hop: 14/16 both.

## What is not measured

- One client set, two runs, one model, no confidence intervals.
- The rubric checks exact facts, not phrasing quality; a correct answer with an unexpected synonym counts as a miss (this happened once and is recorded below).
- Arm B receives all promoted memories rather than a minimal retrieval set, and it searches only the relevant client's datapack - which is the product's scoping advantage, not a neutral condition.
- No latency or dollar cost table.

## Recorded changes

**v1 (kept for the record):** 12 questions, one client's material, one run each. Two questions were flawed (age was in no source; the retirement age was ambiguous). Replaced, then: 12/12 vs 12/12, 29.4% fewer tokens.

**v2 first run:** 36/40 vs 38/40. Audit of the stored answers showed the only difference was `mh07`, where the baseline answered correctly ("stepping back") but the rubric only listed "step back". The rubric group was widened to include "stepping back" and the whole run was repeated, not re-scored by hand. v2 final: 38/40 vs 38/40.

**Known flawed question, left unchanged:** `mh08` asks what Maya's brother split and what he was not involved in. Part of its premise exists only in a memory captured after the fixture notes, so the baseline could not know it; both arms failed it in both runs, so it does not affect the comparison but it is not a clean test.

## Role refusal and self-learning

- Client view cannot read working memory: `canRead("client","working") === false`, covered by `tests/security/role-routing.test.ts` and a live 403 check.
- Self-learning: the datapack currently reports 0% high-match searches over 39 searches; the latest replay returned `no_change`. An earlier gap-fix run (`scripts/gap-demo.ts`) returned `improved` (low 0.2594 -> mid 0.5188); the current result is reported exactly as the tool returned it.
