# Session fixation: session renewal

Challenge focused on reducing the risk of session fixation in the authentication flow.

## Reference code (lab target)

- Related target project: `projects/lab-targets/session-fixation-no-rotate-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Objective

- Identify when a pre-login session can be reused.
- Apply rotation/regeneration of `sessionId` at login.
- Define hardening to prevent improper reuse.

## Expected evidence

- Explanation of the fixation attack.
- Description of session rotation and invalidation of the old session.
- Regression test covering authentication and session swap.
