# Output encoding and templating baseline

Challenge focused on reinforcing XSS mitigation through output encoding and template escaping.

## Objective

- Identify the vulnerable output context.
- Apply context-specific encoding/escape.
- Record defensive evidence for validation and submission.

## Reference code (lab target)

- Related target project: `projects/lab-targets/web-output-encoding-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Reference to the risk of XSS/reflected injection.
- Explanation of why encoding depends on context.
- Hardening proposal with regression tests.
