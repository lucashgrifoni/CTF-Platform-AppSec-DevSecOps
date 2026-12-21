# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] No secret, code or authority lives in a prompt; decisions are made in code from the authenticated session.
- [ ] Retrieved documents are filtered by exact tenant and group before ranking, and only the needed fields reach the prompt.
- [ ] Indexed content comes from approved sources, with recorded provenance and a verified hash.
- [ ] Conversation history and caches are keyed by the authenticated user, and foreign identifiers reveal nothing.
- [ ] Input size, output tokens, per-user budgets and agent steps all have hard limits enforced before the model runs.
- [ ] Model weights come from an approved registry in a safe format and match a pinned hash.
- [ ] Model output is escaped and rendered with an allowlist: no external images, scripts or raw HTML.
- [ ] Guardrails run in code on input and output, not only as instructions in the prompt.
- [ ] Packages suggested by a model are installed only from an approved list at approved versions.
- [ ] Queries written by a model pass an allowlist gate and run with read-only rights.
- [ ] Tools that send data out or act for the user run only on what the user asked for, and irreversible actions wait for confirmation.
- [ ] Chat logs flag extraction attempts after normalizing the text and store no personal data.
