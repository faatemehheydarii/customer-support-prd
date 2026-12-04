# Tasks

## Report page and export

- [x] Add the dynamic, manager-only report with six ordered groups, date selection, data-health warning, and empty-state stock summary in `src/app/store/report/page.tsx`.
- [x] Add a CSV export control in `src/app/store/report/export-button.tsx` and a guarded CSV handler in `src/app/api/store/report/csv/route.ts`.
- [x] Add an explicit report load error and retry in `src/app/store/report/error.tsx`.
- [x] Add Tehran date range validation and focused tests in `src/app/store/report/date-range.ts` and `src/app/store/report/date-range.test.ts`.

## Verification

- [x] Run `npm run lint`, `npm run build`, `npm test`, and `openspec validate --strict add-store-report`.
- [ ] Check the empty, populated, failure, and export states at phone and desktop widths in RTL; authenticated store manager credentials are unavailable.
