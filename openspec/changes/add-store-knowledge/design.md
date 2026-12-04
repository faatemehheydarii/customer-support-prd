# Design

## Routes and access

- `/store/knowledge` renders the dynamic, searchable list.
- `/store/knowledge/new` creates a source; `/store/knowledge/[id]` edits an existing source.
- Pages call `requireStoreRole()`. Read-only staff can inspect entries; write controls are shown only to managers or staff with the `knowledge` edit permission.
- Every Server Action rechecks `requireStorePermission("knowledge")`, validates input, and passes the approved version displayed when the editor opened to `saveKnowledge`.

## Data and behavior

- `listKnowledge` supplies the list's approved/draft state, validity, and expiration.
- `knowledgeDetail` supplies the current approved version, current draft, and history metadata.
- Draft saves use `approve: false`; approval uses `approve: true`. Date-only input is stored through the end of that day in the current Tehran timezone.
- The service does not return old version bodies or actor display names. The page labels the returned actor identifier and does not invent an old-version viewer.

## Files and ownership

- `src/app/store/knowledge/`: dynamic pages and guarded Server Actions.
- `src/components/store/knowledge-editor.tsx`: list editing, previews, and history metadata.
- `openspec/changes/add-store-knowledge/`: proposal, delta spec, tasks, and this design.
- No shared server, database, contract, UI, or dependency files are changed.
