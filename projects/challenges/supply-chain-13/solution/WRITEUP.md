# A secret in history is a published secret

## Root cause

Commit 1 (`Add payments client`) put the payments API key in `config.cjs`. Commit 3 replaced it with `process.env.PAYMENTS_API_KEY`, and the review stopped there. But git keeps every version: the key is in commit 1 for every clone, fork, CI cache and mirror made since 14 October. Removing it from the current files changed nothing for them. The key was still valid, so anyone with the history could use it (CWE-540, CWE-798).

## Fix and rationale

- **Rotate.** `rotation.json` revokes `payments-key-2026-10` and makes `payments-key-2026-11` active. Revocation is what made the sandbox refuse the key you found; it is the only step that protects copies you do not control. The record holds key ids, never values.
- **Catch the next one.** `secret-scan.json` gains `pk_lab_[0-9a-f]{32}`, matching the provider's fixed prefix and the random part's alphabet and length. It catches any future key of this kind, not only the one that leaked, and does not fire on code that reads the key from the environment. Run it as a pre-commit hook and in CI, and enable push protection on the hosting platform where available.

Rewriting history (`git filter-repo`) can reduce future exposure, but it does not reach existing clones and it is never a substitute for rotation.

## Keeping it fixed

- Keep secrets in a secret manager or the deployment environment, never in tracked files.
- Scan the full history once, then every new commit.
- Prefer short-lived or scoped keys, so a leak has a small blast radius and expires.
