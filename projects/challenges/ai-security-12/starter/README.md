# Every AI-assisted change can be traced

The company's AI policy says every AI-assisted commit has a usage record (model, model version, prompt hash, approver) and an independent human review. The quarterly audit runs `audit(commits, records)` in `aiAudit.cjs`, which currently marks everything compliant.

Edit `aiAudit.cjs` so that a commit with `aiAssisted: true` is compliant only when:

- it has at least one record, each with a `model`, a non-empty `modelVersion` and a `promptHash` of 64 hex characters;
- at least one reviewer is not the author;
- a record's `approvedBy` is someone other than the author **and** one of the commit's actual reviewers.

Commits without AI assistance are compliant. Return each problem as `{ sha, issue }` in `findings`.

Validate your workspace with `ctf challenge validate ai-security-12`.
