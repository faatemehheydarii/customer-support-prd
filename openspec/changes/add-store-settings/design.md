# Design

## Routes and access

- `/store/settings` is dynamic and calls `requireStoreRole()` before `getSettings()`.
- Managers see the subscription; staff do not.
- The page is read-only unless the current user is a manager or has the `settings` edit permission.
- Every save calls a Server Action that rechecks `requireStorePermission("settings")`, validates its input, and passes the displayed `rowVersion` to `updateSettings`.

## Data and behavior

- Each supported settings section saves independently and updates the shared row version after success, preventing later saves from using a stale version.
- The UI exposes existing hours, response text, fallback contact, capabilities, and tone fields.
- The timezone is displayed read-only because the service has no timezone patch. Last-change actor/time details are omitted because the service does not return them.
- Subscription renewal is informational only and does not initiate payment.

## Files and ownership

- `src/app/store/settings/`: dynamic page and guarded Server Action.
- `src/components/store/settings-editor.tsx` and its settings section components: forms and permission-aware UI.
- `src/app/store/layout.tsx`: role-filtered navigation.
- No shared server, database, contract, or dependency files are changed.
