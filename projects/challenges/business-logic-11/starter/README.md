# Admin actions: dual control and logging

Objective: reduce risk of critical **admin** **actions** with **dual** **control** (maker-checker or independent approval) and immutable, correlatable, and reviewed audit **logging**.

## Reference code (lab target)

- Related target project: `projects/lab-targets/admin-privileged-no-dual-approve-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Inventory of privileged operations and a two-step approval model.
- **Logging** policy (who, what, when, before/after) and retention.
- Tests or checks that prevent immediate effect without an audit trail and without a second-factor human **control** where applicable.
