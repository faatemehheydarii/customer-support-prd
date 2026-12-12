# UI audit method

Read-only. Do not change code or design during an audit.

1. **Inventory.** List every surface (URL or route) and its mode (Persuade / Operate / Read / Experience).
2. **Capture.** Screenshot each surface at 390×844 and 1366–1440 wide, full page, with real data. Capture key states you can reach (empty, loading, error, success, disabled, focus). Note any state you could not reach.
3. **Read the system.** Open the token file and shared components. Note hard-coded values, competing radii/shadows, icon sets, type scale.
4. **Assess, in this order:**
   1. Design specificity — is it authored for this product, or category-interchangeable? (judge before checklists)
   2. Checklist 1→10 (`checklist.md`) per surface.
   3. Anti-patterns (`anti-patterns.md`) — report only where they hurt.
   4. Consistency across surfaces — same components, same tokens, same voice.
   5. RTL/Persian rules.
5. **Score** five dimensions 0–4:
   - Accessibility · Responsive & touch · Theming & tokens · Visual hierarchy & composition · Consistency & specificity
   - 18–20 Excellent · 14–17 Good · 10–13 Acceptable · 6–9 Poor · 0–5 Critical
6. **Write findings** one per issue (`UI-01`, `UI-02` …): surface and element, rule, what is wrong, user impact, severity P0–P3, concrete fix. Separate **observed** (seen in a screenshot or code) from **assumed** (needs confirmation).
7. **Systemic patterns** — recurring problems that point to a token or component fix.
8. **What works** — 3–5 strengths to keep.
9. **Prioritized actions** — P0, then P1, then P2; group by the token/component change that fixes many findings at once.
10. **Not checked** — list honestly (real devices, screen readers, live site, etc.).
