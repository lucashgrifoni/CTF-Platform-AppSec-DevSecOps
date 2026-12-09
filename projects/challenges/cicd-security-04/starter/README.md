# Checksums that someone else cannot rewrite

The build job uploads an artifact with the app files and a `SHA256SUMS` list. The deploy job downloads it and calls `verifyArtifact(artifact, buildDigest)` in `verifyArtifact.cjs`. A red-team exercise replaced `app.js` in the artifact storage and rewrote `SHA256SUMS` to match: the deploy went through.

The build job also publishes `buildDigest`, the SHA-256 of `SHA256SUMS`, as a **job output**: a channel the artifact storage cannot change.

Edit `verifyArtifact.cjs` so the artifact is accepted only when:

- the SHA-256 of `SHA256SUMS` equals `buildDigest`;
- every file listed is present and matches its digest;
- no file other than `SHA256SUMS` is present without being listed.

Validate your workspace with `ctf challenge validate cicd-security-04`.
