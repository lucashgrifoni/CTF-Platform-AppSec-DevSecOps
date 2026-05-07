# Limits: per-user quotas and burst

Objective: define fair **limits** **per user**, with clear **quotas** and a **burst** policy (e.g., token bucket or leaky bucket) verified on the server.

## Reference code (lab target)

- Related target project: `projects/lab-targets/per-user-quota-burst-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Abuse scenario (quota bypass or excessive **burst**) and impact.
- **Per user** quotas with window and metrics on the server (without trusting the client for the window).
- Remediation proposal and regression test.
