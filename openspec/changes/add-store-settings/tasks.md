# Tasks

## Page and access

- [x] Add the dynamic SCR-24 page in `src/app/store/settings/page.tsx`, backed by `getSettings`.
- [x] Filter store links in `src/app/store/layout.tsx` by role and settings permission.
- [x] Add subscription and settings forms in `src/components/store/settings-editor.tsx` and `src/components/store/settings-*.tsx`.

## Mutations and verification

- [x] Add guarded, version-aware actions in `src/app/store/settings/actions.ts`.
- [x] Add validation and permission tests in `src/app/store/settings/actions.test.ts`.
- [x] Run `npm run lint`, `npm run build`, `npm test`, and `openspec validate --strict add-store-settings`.
- [ ] Check manager and read-only staff scenarios at phone and desktop widths in RTL; no store credentials are available in the browser session.
