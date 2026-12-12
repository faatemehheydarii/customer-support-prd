# UI checklist (priority order)

Order and impact from UI UX Pro Max; floor values from Impeccable's craft floor; restraint rules from Frontend Design.

## 1. Accessibility — CRITICAL
- Text contrast ≥4.5:1 (large ≥3:1); placeholder text too. On colored surfaces tint secondary text, never plain gray.
- Visible focus ring (2–4 px, ≥3:1) on every interactive element; tab order = visual order.
- Icon-only buttons have an accessible name; decorative icons are hidden from screen readers.
- Color is never the only signal (add icon or text to error/success/stale states).
- One h1, no skipped heading levels; landmarks (header/main/nav/footer).
- `prefers-reduced-motion` keeps state changes but drops decorative motion.

## 2. Touch & interaction — CRITICAL
- Targets ≥44×44 px on touch (web floor 24×24 with spacing); ≥8 px between targets.
- Press/hover feedback on all controls; loading state on async buttons; no hover-only actions.

## 3. Performance — HIGH
- Reserved space for images/cards (no layout shift); lazy-load below the fold; no animating width/height.

## 4. Style & consistency — HIGH
- Style matches product type and mode; one icon set and stroke; one radius scale; one elevation scale.
- One primary action per screen; secondary actions visibly subordinate.
- Same component looks the same everywhere (buttons, chips, cards, inputs).

## 5. Layout & responsive — HIGH
- Mobile-first; no horizontal scroll; systematic breakpoints; consistent max-width on desktop.
- Spacing on a 4/8 scale: tight inside groups, generous between groups, more space above a heading than below.
- Core content first on mobile; fixed bars reserve space; nested scroll avoided.

## 6. Typography & color — MEDIUM
- Clear type scale with real steps (size and weight); body ≥16 px on mobile; measure 45–75 ch.
- Semantic color tokens (primary, surface, muted, success, warning, danger, info); accent only for actions, selection and state.
- Tabular figures for prices and tables.

## 7. Motion — MEDIUM
- Operate surfaces: 150–250 ms, motion only for state. Persuade surfaces: one authored moment, not section-by-section fades.

## 8. Forms & feedback — MEDIUM
- Visible labels (not placeholder-only); helper text; error below the field, specific, kept until fixed; inputs keep values on error.
- Success shown only after the action really succeeded.
- Empty, loading (skeleton over spinner in content), error and success states all designed.

## 9. Navigation — HIGH
- Current location highlighted; navigation in the same place on every page; predictable back; key screens reachable by URL.

## 10. Data display — LOW
- Tables align numbers, have readable headers, and an empty state; charts have legends and do not rely on color alone.

## Product-specific must-haves (this project)
- Freshness labels («به‌روزشده … پیش»), stale/unknown stock and sponsored labels are visible and never color-only.
- Prices and product names in cards are scannable; product cards in chat fit a 360 px phone and a 400 px widget panel.
