# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Workflow and job tokens get the minimum permissions; write access is granted per job, only where needed.
- [ ] Untrusted text (issue titles, PR bodies, branch names) never goes straight into a `run:` step; it is passed through environment variables and quoted.
- [ ] Third-party actions are pinned to a full commit SHA and reviewed before upgrade.
- [ ] Secrets are scoped to the jobs and environments that need them and never printed or written to artifacts.
- [ ] Cloud access uses short-lived OIDC credentials instead of long-lived keys.
- [ ] Branch protection requires review and the security checks before merge, including for pipeline files.
- [ ] Release artifacts carry checksums or signatures and provenance that consumers can verify.
