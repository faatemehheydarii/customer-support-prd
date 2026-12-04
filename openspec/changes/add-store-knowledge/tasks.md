# Tasks

## Pages and access

- [x] Add the dynamic knowledge list in `src/app/store/knowledge/page.tsx`.
- [x] Add dynamic create/edit pages in `src/app/store/knowledge/new/page.tsx` and `src/app/store/knowledge/[id]/page.tsx`.
- [x] Add the editor in `src/components/store/knowledge-editor.tsx` with read-only role behavior.

## Mutations and verification

- [x] Add permission-checked, version-aware saves in `src/app/store/knowledge/actions.ts`.
- [x] Add input, permission, date and concurrency tests in `src/app/store/knowledge/actions.test.ts`.
- [x] Run `npm run lint`, `npm run build`, `npm test`, and `openspec validate --strict add-store-knowledge`.
- [ ] Check the list and editor at phone and desktop widths in RTL; no store credentials are available in the browser session.
