---
name: ux-skill
description: Rigorous UX audit and usability review of a product's screens and journeys — task completion, information architecture, navigation, cognitive load, feedback, errors, accessibility and empty/loading/error/success states — scored against Nielsen's heuristics and named UX frameworks, with severity and concrete fixes. Use for "UX audit", "usability review", "heuristic evaluation", "is this easy to use", or comparing two flows. Not for visual styling (use ui-skill) and not a substitute for user research.
license: Combines ideas from ux-audit (eliaalberti, MIT), ux-heuristics (wondelai, MIT) and design-review (Humbleteam, MIT).
---

# UX Skill — usability audit and review

One skill that merges three:
- **ux-audit** — journey walk, four evaluation passes, stable check IDs, evidence rules, framework coverage.
- **ux-heuristics** — Krug's principles, the 10-question quick diagnostic, a 10/10 score with "what gets us to 10".
- **design-review** — Before / After / Why issue format with exactly one citation, modes (review, compare, decide), "fewer, well-evidenced issues".

## What all three agree on (the core)

1. **Goal first.** Severity depends on the user's goal; name the goal and user type before judging anything.
2. **Evidence, not opinion.** Every finding points to something observable on a named screen or a reproduced interaction. Interactions you could not exercise are listed as *not assessable*, never guessed.
3. **Nielsen's 10 heuristics** are the shared backbone; other frameworks add depth.
4. **Severity by impact × frequency × persistence** on one scale (below).
5. **Fewer, stronger findings** beat padded lists; merge duplicates into journey-level findings.
6. **Always include what works.**
7. **Separate observed issues from assumptions; never invent research findings.**
8. **Prioritize before redesigning.** The audit ends with priorities, not a new design.

## Severity (shared scale)

| Level | Meaning | Maps to |
|---|---|---|
| **Critical** | Blocks the goal, loses data/money/trust, or legal/accessibility failure | Nielsen 4 · P0 |
| **High** | Significant friction; some users give up or make errors | Nielsen 3 · P1 |
| **Medium** | Noticeable; users recover | Nielsen 2 · P2 |
| **Low** | Cosmetic or polish | Nielsen 1 · P3 |

High and Critical findings need a named heuristic **and** observable evidence.

## Workflow

1. **Intake** (ask once, in one batch, only what is missing): product and primary user goal(s), user types (first-time / returning / staff), platform, journeys in scope, depth. Read the PRD/brief instead of asking when it exists.
2. **Inventory** every screen and state per journey (see `references/method.md`).
3. **Walk** each journey as the user, then run the four passes in `references/method.md`:
   A. goal walk · B. heuristic sweep · C. named checks · D. journey-level review.
4. **Quick diagnostic** — the 10 yes/no questions in `references/frameworks.md`; each "no" is a finding or links to one.
5. **Calibrate** — apply severity, merge duplicates, assign IDs (`UX-01`… by severity; `+01`… for positives), tag each **Observed** or **Assumed**.
6. **Score** — start at 10, deduct ~2 per High/Critical and ~1 per Medium/Low *diagnostic* failure; also give Nielsen 0–4 per heuristic. State what gets the product to 10/10.
7. **Report** with `references/report-template.md`.

## Issue format (every finding)

1. **Where** — exact screen and interaction (route, element, state).
2. **Problem** — the observable fact (Before).
3. **Impact** — what it does to the user's goal.
4. **Severity** — Critical / High / Medium / Low.
5. **Fix** — a concrete design improvement (After); note effort S/M/L.
6. **Why** — exactly one primary citation (Nielsen #, WCAG 2.2 SC, Krug principle, or a named law), plus the stable check ID if one applies.
7. **Observed / Assumed.**

## Modes

- **Audit** (default): whole product or journey → full report.
- **Review**: one screen → 0–4 score and up to 6 issues, ending with the single most important fix.
- **Compare**: two or more variants → score each, up to 5 shared dimensions with an edge per row, a named winner and the fact that would flip it.
- **Decide**: a design question (e.g. "modal or drawer?") → answer first, cite, use the screen as evidence if given.

## Boundaries

- Does not judge visual aesthetics (hand to **ui-skill**), except where visuals break usability (contrast, hierarchy that hides the main action).
- Not user research: findings are expert predictions; recommend testing for anything uncertain.
- Respects product rules in the PRD (e.g. legal or safety constraints); a "fix" must not break them.
- No dark patterns in recommendations; flag them when found.

## Success criteria

- Every finding has all seven parts; every High/Critical has a citation and evidence.
- Each journey in scope was walked end to end; what could not be assessed is listed.
- Counts in the summary match the findings table; top 3 fixes are named.
