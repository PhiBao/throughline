# Design review

Reviewed on 2026-12-13 with Playwright screenshots at 1440, 1024 and 390 (`docs/screens/`) and axe-core at 1440 on nine screens.

## Direction check

"The quiet ledger" holds: warm paper, evergreen ink, amber only for signals, hairlines instead of cards, an editorial serif for names and headings. It does not read as a generic AI dashboard, and the same system appears on the landing, the practice desk, the client ledger, the brief and the audit.

## Checklist

| Area | Result |
|---|---|
| Typography | Pass. Newsreader display, Instrument Sans UI, Plex Mono for sources; one hierarchy across screens |
| Hierarchy | Pass. Client name > section > item > source; the amber signal is the only loud element |
| Whitespace and composition | Pass. Generous margins; the client page collapses from two columns to one at 390 without overflow |
| Color consistency | Fixed. `ink-faint` (#9A9080, 2.76:1) and amber text (#A9670E, 3.99:1) failed WCAG AA; changed to #736B5E (4.63:1) and #94600C (4.70:1) |
| Shape language | Pass. 3px surfaces, 999px only for chips, no pill buttons |
| Component consistency | Pass. Every screen uses the same primitives |
| Information density | Pass. The audit table is dense but readable on hairlines; wide tables scroll at 390 by design |
| Responsive | Pass at 1440/1024/390 for all nine screens |
| Loading states | Pass. Named agent progress, skeletons, disabled actions |
| Empty states | Pass. Story, brief, capture, client view, gaps |
| Error states | Pass. See `docs/failure-matrix.md` |
| Hover/active states | Pass. Text links underline, buttons change surface, rows take an evergreen rule |
| Accessibility | Pass after the color fix: axe reports 0 serious/critical. Drawer uses native `dialog` (focus trap, esc). Form controls have labels |
| Motion | Pass. 160-200ms state transitions only; reduced motion respected |
| Visual polish | Pass. No gradients, no glass, no bento, no stock sparkles |

## Deviations from the plan

- The "Ask about this" chat from `DESIGN.md` was not built; "Why this?" covers the need and a chat would dilute the ledger interaction.
- The proof page sits under the product layout so a judge can reach it from the header.

## Evidence

`docs/screens/<screen>-<width>.png` for landing, practice, client story, brief, plan, audit, capture, client view and proof. `docs/screens/client-view-formatted.png` shows the client view after the summary markdown fix (4 headings, 1 list, 0 raw markers).
