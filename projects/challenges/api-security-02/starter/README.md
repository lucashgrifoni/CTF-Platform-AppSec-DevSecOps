# Mass assignment / schema validation

Challenge focused on protecting APIs against writes to unexpected fields.

## Reference code (lab target)

- Related target project: `projects/lab-targets/mass-assignment-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Objective

- Recognize the mass assignment risk.
- Apply schema validation with an allowlist.
- Ensure deny-by-default for unauthorized properties.

## Expected evidence

- Explanation of the vector (payload with extra fields).
- Server-side remediation by schema.
- Hardening strategy with API contract tests.
