---
name: ui-skill
description: Visual UI design, review and audit for web product screens and landing pages, including Persian RTL ones. Use when designing, restyling, critiquing or auditing how an interface looks — layout, hierarchy, typography, color, components, states, responsiveness, visual accessibility and brand fit — or when asked for a "UI review/audit". Not for UX flows, task analysis or usability heuristics (use ux-skill), and not for writing backend code.
license: Combines ideas from Impeccable (Apache-2.0), UI UX Pro Max and Anthropic's frontend-design skill.
---

# UI Skill — visual design and UI audit

One skill that merges three: **Impeccable** (modes, craft floor, audit scoring, P0–P3), **UI UX Pro Max** (prioritized rule categories, measurable checks, pre-delivery checklist) and **Frontend Design** (distinctive point of view, anti-template list, copy in design). Where they overlap, the shared rule is stated once here.

## What all three agree on (the core)

1. **Ground the design in the subject.** The product, its users and their real scene decide the look; a design an unrelated product could reuse unchanged has failed.
2. **Pick the surface mode first** (from Impeccable) — it sets how bold to be:
   - **Persuade** (landing, marketing): one memorable idea, bold and specific.
   - **Operate** (app, chat, dashboards, admin, settings): familiarity, scanability, precision; brand lives in details.
   - **Read** (docs, help): structure and measure.
   - **Experience** (showcases): the content leads.
3. **Tokens, not values.** Color, type, spacing, radius, shadow and motion come from one token system; no raw hex in components.
4. **A quality floor that is never announced but always met:** contrast, focus, states, responsive, reduced motion, real content.
5. **Avoid template defaults** unless the brief asks for them (see `references/anti-patterns.md`).
6. **Verify by looking.** Render at the real sizes (phone 390×844 and desktop 1366–1440 wide at least), batch the fixes, look again.
7. **Words are design.** Controls name their action; errors say what happened and how to fix it; empty screens invite the next step.

## Workflow

1. **Context.** Read the product brief/PRD, `design.md` or DESIGN.md, the token file and existing components. Note language and direction (RTL?).
2. **Mode per surface.** List each screen and its mode.
3. **Choose the task:**
   - *Design or restyle* → plan first: 4–6 named colors, typefaces and roles, layout concept (ASCII wireframe), 2–3 principles. Review the plan against `references/anti-patterns.md`; revise anything generic; then build. Read `references/craft-floor.md` right before editing UI.
   - *Audit or review* → follow `references/audit-method.md` and write the report with `references/report-template.md`. Do not change code during an audit.
4. **Check** against `references/checklist.md` (priority order 1→10) at both sizes.

## Severity (shared scale)

- **P0 Blocking** — prevents a task or breaks the layout.
- **P1 Major** — WCAG AA failure, broken state, strong confusion.
- **P2 Minor** — annoyance, inconsistency, workaround exists.
- **P3 Polish** — nice to fix. Keep P3s few.

## Persian / RTL rules (project-specific, always on for fa)

- `dir="rtl"` on `<html>`; logical properties only (`ms/me/ps/pe/start/end`, `text-start`); verify mirrored icons (arrows, chevrons, send).
- Persian digits and Jalali dates in product copy; correct half-space (ZWNJ); numbers in prices use the same digit set throughout.
- A Persian-designed typeface (e.g. Vazirmatn) with line-height ≥1.7 for body; avoid letter-spacing on Persian text; no all-caps concerns, but avoid bold+italic (Persian has no italic).
- Line length 45–75 characters; mixed LTR fragments (model numbers, URLs) get `dir="ltr"` isolation.

## Boundaries

- Does not judge task flows, information architecture or heuristics in depth — hand those to **ux-skill**.
- Does not invent brand claims, numbers or content; ask before replacing factual copy.
- Does not override a pinned brief: the brief's own words win over every default here.

## Success criteria (self-check before delivering)

- Every finding names the exact screen and element, the rule it breaks, the user impact, severity and a concrete fix.
- Every screen was looked at at phone and desktop width; what was not checked is stated.
- Scores and counts in the report match the findings list.
