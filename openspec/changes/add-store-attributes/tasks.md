# Tasks

## Attribute page and permissions

- [x] Add the dynamic, read-only-capable SCR-28 page in `src/app/store/attributes/page.tsx`.
- [x] Add add/edit table and form UI in `src/app/store/attributes/catalog-attributes-editor.tsx`.
- [x] Add permission-checked saves and focused tests in `src/app/store/attributes/actions.ts` and `src/app/store/attributes/actions.test.ts`.

## Verification

- [x] Run `npm run lint`, `npm run build`, `npm test`, and `openspec validate --strict add-store-attributes`.
- [ ] Check read-only, edit, and validation states at phone and desktop widths in RTL; authenticated store accounts are unavailable.
