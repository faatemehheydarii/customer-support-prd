# design.md — Persian RTL Design System (shadcn/ui + Tailwind)

## Status

Implemented from the approved design system (P-01, Claude Design).
Source of truth for values: `design/design-system/tokens.json` and
`design/design-system/README.md` (rules, status mapping, UI text).
Tokens are written as CSS variables in `src/app/globals.css` (shadcn theme).
Visual references for screens: `design/screens/` and `design/prototype/`.
Light theme only in v1.

## Brand Inputs

- Product name (working): «دستیار پشتیبانی» — store name in the demo: «فروشگاه نمایشی»
- Primary color: Modern Teal `#0f766e`
- Visual style: calm, clear, work-first, trustworthy
- Brand voice: polite, plain, honest
- Font: Vazirmatn (local woff2 in `src/assets/fonts/`)
- Logo: none yet; store mark = generic shopping-bag icon (DEC-305)

## Language and Direction

- `<html lang="fa" dir="rtl">`.
- Logical utilities only: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`,
  `text-start`/`text-end`. Never `ml-*`, `mr-*`, `left-*`, `right-*`.
- Persian digits everywhere in product copy (`toLocaleString('fa-IR')`);
  Jalali dates (`src/lib/format.ts`); `tabular-nums` in numeric columns.
- Correct half-space (ZWNJ), Persian «ی» and «ک».
- Latin text, codes, URLs in `dir="ltr"` or `<bdi>`.
- Directional icons (arrows, chevrons) are mirrored in RTL.

## Principles

1. Work first: an admin must find every request that needs a human within
   60 seconds (BO-02).
2. Status always has a text label, never color alone (NFR-03).
3. Visual honesty: «نامشخص» is never green; «در حال ثبت» never looks like
   «ثبت شد».
4. One owner, one sign: a human-owned conversation (S4) has a solid
   `owner-human` badge; everything else uses subtle badges.
5. One primary action per area.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| background | #f7faf9 | page background |
| foreground | #142624 | main text |
| card / popover | #ffffff | cards, inputs, assistant bubble, menus |
| primary | #0f766e | main action, link, current selection, customer bubble |
| primary-foreground | #ffffff | text on primary |
| primary-hover | #115e59 | hover/pressed primary |
| secondary (= accent) | #e7f4f1 | secondary button, selected row, admin bubble |
| secondary-foreground | #0b3b38 | text on secondary |
| muted | #eef3f2 | table header, system message, disabled |
| muted-foreground | #4f6260 | secondary text |
| destructive | #b42318 | error, destructive action |
| border | #d3dcda | separators |
| input | #7d8e8c | control borders (3:1) |
| ring | #0d9488 | focus ring |
| sidebar | #0b3b38 | panel rail |
| sidebar-foreground | #e6f2ef | rail text |
| sidebar-muted-foreground | #9cc9c1 | rail secondary text |
| sidebar-active | #155e58 | active rail item |
| sidebar-indicator | #99e2d6 | active indicator |
| success / success-subtle | #166534 / #e8f5ec | in stock, resolved |
| warning / warning-subtle | #8a4b06 / #fdf1dc | unknown stock, needs human |
| info / info-subtle | #1d4f91 / #e8f0fb | waiting for customer |
| danger-subtle | #fdecea | error background |
| neutral-strong / neutral-subtle | #3f4e4c / #edf1f0 | out of stock, closed |
| owner-human | = sidebar | solid S4 badge |

Radius: sm 6px (badge) · md 10px (button, field; shadcn `--radius`) ·
lg 14px (card, dialog, table) · xl 20px (chat bubble) · full.
Spacing: 4px grid (4, 8, 12, 16, 24, 32, 48).
Shadow: sm (card), md (menu), lg (dialog); color rgba(11,59,56,…).

## Typography

One family: Vazirmatn, fallback `Tahoma, system-ui, sans-serif`.

| Style | Size / line | Weight | Use |
| --- | --- | --- | --- |
| display | 28/40 | 700 | page title in panels |
| title-lg | 22/34 | 700 | section and dialog title |
| title | 18/28 | 600 | card title |
| body-lg | 16/28 | 400 | chat messages (min 16px on mobile) |
| body | 14/24 | 400 | panels, tables, forms |
| label | 14/20 | 500 | buttons, fields, headers |
| caption | 12/20 | 400 | time, counters; smallest allowed |

## Scrollbars

- One style everywhere, set once in `src/app/globals.css`: 6px thin, thumb `--primary` (hover `--primary-hover`), light rounded track `#e6ecea`, no arrow buttons. Do not restyle scrollbars per component.
- Text boxes grow with their content up to 4 lines; the scrollbar appears only after that (DEC-306).

## Status Mapping

Conversation (VL-01; admin panel labels DEC-337):

| State | Label | Background | Text |
| --- | --- | --- | --- |
| S1, S2 | منتظر مشتری | info-subtle | info |
| S3 | نیازمند رسیدگی | warning-subtle | warning |
| S4 | در حال رسیدگی | owner-human (solid) | primary-foreground |
| S5 | حل‌شده | success-subtle | success |
| S6 | حل‌شده + «بدون تأیید» | neutral-subtle | neutral-strong |

Stock: موجود = success · ناموجود = neutral-strong · نامشخص = warning. Show
the verification time only next to a definite result (DEC-78).
Customer wait time: amber from 15 min, red from 30 min (DEC-301, DEC-304).

## Components

Use shadcn/ui first (`src/components/ui`). Shared patterns in
`src/components/shared`: page header, empty state, status badge, stock badge,
confirm dialog, toast (`sonner`, top of page in panels — CH-64), form field
with label, help text and error in a fixed place, panel shell (rail +
content), product card (chat, DEC-339).

## UI Text

Exact wording comes from PRD-05a/05b/05c and the VL lists in PRD-04-DD.
The assistant is called «دستیار», never «بات». Buttons name the action
(«تحویل‌گرفتن»، «گفت‌وگو با پشتیبان»). No «demo»/«sample» wording in screens.
