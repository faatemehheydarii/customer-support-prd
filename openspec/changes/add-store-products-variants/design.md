# Design

## Routes and access

- `/store/products` renders both list and edit views using query parameters, following DEC-145.
- Read through `listProducts`, `productDetail`, and `listAttributes` only after `requireStoreRole()`.
- Mutations call `saveProduct` and `saveVariant` only after `requireStorePermission("products")`.
- Staff without edit permission can inspect all supported values but cannot submit mutations.

## Data and behavior

- Product input uses approved catalog attribute names and allowed values; optional price and discount are integer values.
- Until `listAttributes` exposes value type and selection cardinality, the editor can only render active product-level list attributes and their allowed values.
- Product writes pass the approved version displayed when the form opened as `expectedVersion`.
- Variant activation remains disabled until the current approved inventory is present. Every variant links to `/store/inventory/[variantId]`.
- Mount `ProductImages` from `src/components/shared/product-images.tsx` in the edit view for persisted products; its API handles upload, deletion, and primary-image selection.
- The shared image GET requires edit permission. Read-only staff see a clear limitation message rather than an empty image list; enabling image reads for them requires a shared API contract change.
- Server-returned decimal values are converted to plain numbers before they cross the Server/Client Component boundary.
- Existing shared catalog functions do not support image upload/reordering, variant approval drafts, or an `expectedVersion` for variant writes. The history function returns an actor identifier/source but no display name or change summary. The UI will not pretend those operations are available; the PR description will request the missing shared contract.

## Files and ownership

- `src/app/store/products/`: page and guarded Server Actions.
- `src/components/store/`: editor, variant list, and view types.
- `openspec/changes/add-store-products-variants/`: proposal, delta spec, tasks, and this design.
- No shared server, contract, UI, database, or dependency files are changed.
