# Design

## Routes and access

- `/store/attributes` is dynamic and calls `requireStoreRole()` before `listAttributes()`.
- Managers and staff with `products` edit permission may add or edit. Other staff have a read-only list.
- `saveAttributeAction` rechecks `requireStorePermission("products")`, validates the input, calls `saveAttribute`, and revalidates the attributes and product routes.

## Data and behavior

- The page uses the existing `listAttributes` and `saveAttribute` service functions only.
- Current reads expose name, allowed values, product/variant level, and active state. The writer creates an approved list-valued version with empty synonyms.
- Unsupported value types, synonyms, searchable state, drafts, and version history are disclosed in the UI and PR; the page does not claim support for them.

## Files and ownership

- `src/app/store/attributes/`: dynamic page, client editor, Server Action and focused tests.
- `openspec/changes/add-store-attributes/`: proposal, delta spec, tasks, and this design.
- No shared server, database, contract, layout, UI, or dependency files are changed.
