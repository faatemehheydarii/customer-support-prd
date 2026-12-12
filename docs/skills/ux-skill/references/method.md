# Method

## Inventory
For each journey: list screens in order; for each screen note the step name, the primary action, the states reached (empty, loading, error, success, disabled, waiting) and what could not be reached. Run the real product where possible (local build or staging); otherwise screenshots. Illegible text is marked, never guessed.

## Four passes
- **A. Goal walk** — as each user type, try to complete each goal. Note every hesitation, dead end, extra step, surprise, and the moment of success or failure.
- **B. Heuristic sweep** — Nielsen 1–10 per screen; then Krug's trunk test on each page.
- **C. Named checks** — run the 16 IDs in `frameworks.md` against every screen.
- **D. Journey-level review** — consistency across screens, information architecture (labels, grouping, depth), navigation and discoverability, cognitive load (choices per decision point; >4 visible options is a flag), peak-end, trust at high-stakes moments, accessibility of the whole path (keyboard, screen reader status messages, focus after actions).

## States checklist (per interactive screen)
Empty (first use) · Loading (and slow/timeout) · Error (with recovery) · Success (only after real success) · Partial (some data stale/missing) · Permission denied · Offline/service down.

## Evidence rules
- Observed = seen in the running product, screenshot or code path you traced. Assumed = plausible but not verified; say what would confirm it.
- Interaction qualities you did not exercise (screen reader, real devices, latency on slow network) go to "not assessable".
- Borderline contrast: measure or flag for a checker; do not assert.
- No invented user research, analytics or quotes.

## Prioritization
Order: Critical → High → Medium → Low; within a level, by how many users and how central the journey is. Group fixes that share a cause. Mark quick wins (S effort, High/Critical) first.
