# Negative testing: abuse cases pack

Objective: treat **abuse** **cases** as first-class citizens in the test **pack** — automated **negative** **testing** (not just documented) for expected failures, limits, and malicious flows.

## Reference code (lab target)

- Related target project: `projects/lab-targets/abuse-case-pack-happy-only-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- List of abuse **cases** mapped to tests that must fail or reject.
- Minimum coverage criteria (e.g., at least N **negative** paths per critical module).
- CI integration: the **pack** cannot pass with happy path alone.
