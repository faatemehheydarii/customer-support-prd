# Frameworks and checks

## Nielsen's 10 heuristics (backbone; score each 0–4)
1. Visibility of system status · 2. Match between system and the real world · 3. User control and freedom · 4. Consistency and standards · 5. Error prevention · 6. Recognition rather than recall · 7. Flexibility and efficiency of use · 8. Aesthetic and minimalist design · 9. Help users recognize, diagnose and recover from errors · 10. Help and documentation

## Krug's principles (ux-heuristics)
- **Don't make me think** — self-evident labels, plain language, action verbs.
- **Clicks don't matter, confidence does** — each step obvious; shallow navigation.
- **Cut half the words** — remove happy talk; keep critical disclosures.
- **Trunk test** — dropped on any page, can the user tell: what site, what page, main sections, options here, where they are, how to search?
- Ethical boundary: clarity never hides unfavorable terms; exits and cancellation are never buried.

## Quick diagnostic (10 yes/no)
1. Is it clear what this page is and whose it is?
2. Is the main action obvious?
3. Can the user tell where they are and how to go elsewhere?
4. Can they find what they need (search, categories, entry points)?
5. Does the system show what is happening (loading, saved, sent, waiting)?
6. Do errors say what happened and how to fix it?
7. Can the user undo, go back or cancel?
8. Does everything work without hover?
9. Are all controls labeled (no mystery icons)?
10. Is anything confusing, contradictory or surprising?

## Other frameworks (use where they add insight; cite by name)
- **Shneiderman's 8 golden rules** — consistency, shortcuts, informative feedback, closure, simple error handling, easy reversal, user in control, low memory load.
- **Gerhardt-Powals** cognitive principles — reduce uncertainty, fuse data, present new information with meaningful aids, limit data-driven tasks.
- **Bastien & Scapin** — guidance, workload, explicit control, adaptability, error management, consistency, significance of codes, compatibility.
- **Laws** — Hick (choices ↑ time), Fitts (target size/distance), Miller (chunking), Jakob (users expect what other sites do), Peak-End (memory of peaks and endings).
- **Fogg B=MAP** — for the key conversion action: motivation, ability, prompt.
- **Cialdini** — trust signals present? persuasion used ethically?
- **Gestalt, Norman** (affordances, signifiers, mapping, feedback, constraints), **Tognazzini** first principles.
- **WCAG 2.2 AA** — 1.3.1, 1.4.1, 1.4.3, 1.4.11, 2.1.1, 2.4.3, 2.4.6, 2.4.7, 2.5.8, 3.2.3/3.2.4, 3.3.1–3.3.3, 4.1.3 (status messages).
- **Content design** — plain words, front-loaded meaning, consistent terms, action-named buttons, specific errors.

## Named checks (stable IDs — same issue, same ID across audits)
CTA-AMBIGUITY · DEAD-END · FAKE-AFFORDANCE · CONTRAST-FAIL · TOUCH-TARGET · JARGON-LEAK · PROGRESS-BLIND · ERROR-VAGUE · FORM-FRICTION · OVERLOAD · PATTERN-DRIFT · TRUST-GAP · DARK-PATTERN · STATE-GAP · HIERARCHY-FLAT · RECALL-TAX

## Heuristic conflicts (resolve explicitly)
Simplicity vs flexibility → progressive disclosure · Consistency vs context → consistent unless the context truly differs · Efficiency vs error prevention → prefer undo over confirmations · Discoverability vs minimalism → show primary, disclose secondary.

## Dark patterns to flag
Forced continuity · roach motel · confirmshaming · hidden costs · disguised ads (e.g. sponsored results not labeled) · false urgency.
