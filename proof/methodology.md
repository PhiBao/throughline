# Measurement methodology

Run: `pnpm measure` (writes `proof/results.json`). All data is synthetic.

## What is measured

One client (Maya Chen), 12 questions with ground truth written from the fixtures before any run.

- **Arm A (baseline):** every meeting note and every client document is stuffed into the prompt (the "just give the model everything" approach).
- **Arm B (Throughline memory):** the memory the product actually uses: promoted client memory read from Meko, `memory_search` for the question, and `knowledgebase_search` for the question.

Both arms use the same model (`Qwen/Qwen3-30B-A3B-Instruct-2507` on Nebius Token Factory), the same system prompt and the same answer limit. Grading is deterministic: each question lists exact tokens that must appear (lowercase substring match), with no LLM judge. Input tokens are the provider's `prompt_tokens` for each call.

## Results

| Arm | Correct | Input tokens | Tokens / question |
|---|---|---|---|
| A - raw notes and documents | 12 / 12 | 11,696 | 975 |
| B - Throughline memory | 12 / 12 | 8,252 | 688 |

**29.4% fewer input tokens with the same 12/12 correctness** on this small fixture. The saving is not the headline 90% from Meko's large-datapack benchmarks, and it is not claimed to be: this datapack is tiny. The advantage grows with the size of the client record, because arm A grows linearly with every meeting while arm B retrieves.

## What is not measured

- One client, one run per question, one model. No confidence intervals.
- The rubric checks exact facts, not phrasing quality.
- Arm B benefits from curated memory written by the advisor; that curation is the product's value, and it is human work.
- No latency or cost table beyond tokens.
- The memory arm also receives all promoted memories, so it is not a minimal-retrieval arm.

## Recorded changes (honest revision)

**Run 1** (kept here because results changed after it):

- `q02` asked Maya's age. Neither arm could answer it: her age is in the client profile, not in the notes, and neither arm had it. It was a flawed question, not a product result.
- `q05` asked the first retirement age she mentioned. The notes contain 62 (February) and 60 (June after the COO was hired), so the ground truth was ambiguous; the memory arm answered 60 and was marked wrong.
- Run 1 totals: arm A 11/12, arm B 10/12, 30.8% fewer tokens.

`q02` was replaced with "Which two children does Maya have?" (both names are in the notes) and `q05` with "What did Maya consider doing with the studio in October 2026?" (sell). Run 2 is the table above. No other question changed.

## Role refusal and self-learning

- Client view cannot read working memory: `canRead("client","working") === false`, covered by `tests/security/role-routing.test.ts`.
- Self-learning: the datapack currently reports 0% high-match searches over 8 searches; the replay of one weak search returned `no_change`. The earlier gap-fix run (`scripts/gap-demo.ts`) returned `improved` (low 0.2594 -> mid 0.5188), which is the loop the product exposes, but the current result is reported exactly as the tool returned it.
