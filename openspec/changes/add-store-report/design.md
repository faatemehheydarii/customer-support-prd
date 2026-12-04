# Design

## Routes and access

- `/store/report` renders the dynamic report and requires `requireStoreManager()`.
- `/api/store/report/csv?from=YYYY-MM-DD&to=YYYY-MM-DD` validates the inclusive Tehran calendar dates and rechecks manager access before calling `eventsCsv`.
- The CSV route sends UTF-8 CSV as an attachment, with no-store and nosniff headers. It does not expose message text.

## Data and behavior

- The page calls the existing `report(from, to)` service with Tehran-midnight boundaries and an exclusive end.
- Presets are calendar ranges in `Asia/Tehran`; custom end dates are inclusive.
- Values use only the report service response. Missing response fields are called out as unavailable rather than shown as fabricated zeroes.
- Empty-range state still displays current stock. Service errors reach a route error boundary with an explicit retry.
- The existing report service does not return all PRD metrics (average messages to close, unanswered messages older than 30 minutes, and detailed shopping breakdowns); expanding its contract is out of scope and called out in the PR.

## Files and ownership

- `src/app/store/report/`: report page, date range utility, CSV export control, route error boundary, and focused date tests.
- `src/app/api/store/report/csv/route.ts`: guarded CSV download route.
- `openspec/changes/add-store-report/`: proposal, delta spec, tasks, and this design.
- No shared server, database, contract, UI, or dependency files are changed.
