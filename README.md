# Throughline

**The client memory that makes every advisor meeting start where the last one ended.**

Independent financial advisors juggle 80-150 client households across a CRM, planning software, email, transcripts and their own memory. Facts survive; meaning does not. Throughline turns every client into a governed memory on the Meko context engine: quiet signals resurface when they matter, specialist agents prepare a cited brief, and the advisor alone decides what becomes shared team memory.

Built for **ContextCon: Remember Everything** (HackerEarth x YugabyteDB/Meko), Financial planning track.

> Status: in build. The live app, proof links and the full documentation arrive here as the build lands.

## Results so far

Blind context recovery on one synthetic client, 12 exact-fact questions, same model and prompt for both arms:

| Arm | Correct | Input tokens | Tokens / question |
|---|---|---|---|
| Raw notes + documents stuffed into the prompt | 12 / 12 | 11,696 | 975 |
| Throughline memory (Meko) | 12 / 12 | 8,252 | 688 |

**29.4% fewer input tokens with the same correctness.** The saving grows with the size of the client record; this fixture is small. Reproduce with `pnpm measure`; method, limits and the recorded revision are in `proof/methodology.md`.
