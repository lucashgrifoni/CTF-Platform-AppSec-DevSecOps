# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Trust and resource policies name exact principals: no `*`, no account root unless the design needs it, no NotPrincipal.
- [ ] Third parties assume roles only with their specific role ARN and an exact external ID.
- [ ] Each workload runs with its own role, and `iam:PassRole` names exact roles and the service they go to.
- [ ] Key policies separate who administers a key from who uses it, and grants are limited to integrated services.
- [ ] Instance metadata requires session tokens, and server-side fetches refuse IP literals and local names.
- [ ] Storage, snapshots, images, queues and topics are shared only with named accounts or sources, with public sharing blocked at the account level.
- [ ] Presigned links are short-lived, read-only and scoped to the caller's own objects; CORS lists exact origins, methods and headers.
- [ ] Secrets live in a secrets manager and are read at runtime, never pasted into configuration.
- [ ] Organization guardrails protect the audit trail with no exception and keep workloads in approved regions.
- [ ] Detections alert every trail-tampering and credential-creation call, whatever the identity type, with exact exceptions only.
