# Tasks

## 1. Mock data and queue behavior

- [x] 1.1 Add synthetic S3/S4 and closed human-history queue records in `src/mocks/admin.ts`; verify records cover each row field in the spec.
- [x] 1.2 Implement typed filtering, ordering, and normalized search in `src/domain/admin/action-queue.ts`; add focused tests for status/assignee filters, closed ordering, Persian-Arabic letter and digit normalization, and active-filter search, then run `npx vitest run src/domain/admin/action-queue.test.ts`.

## 2. Admin queue UI

- [x] 2.1 Build the responsive RTL queue controls, result table, and empty/loading/error states in `src/components/admin/action-queue.tsx`; verify exact UI text against PRD-04-EP03 and PRD-05b.
- [x] 2.2 Connect the `/admin` route to the queue component and mock data in `src/app/admin/page.tsx`; verify refresh, status and assignee filters, search, no-results, and clearing controls work without changing conversation state.

## 3. Integration verification

- [x] 3.1 Run `npm run lint`, `npm run build`, and `npm test`; resolve any failures introduced by this change.
- [x] 3.2 In RTL browser checks at phone and desktop widths, verify default and closed queues, filters, matching and no-result searches, and responsive table behavior; confirm loading/error states never appear as an empty queue.

## Workflow follow-up

- Archive the change only after review requirements are satisfied.
