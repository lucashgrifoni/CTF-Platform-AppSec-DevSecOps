# Check what the provenance actually says

The team downloads `lab-cli` release tarballs and checks their SLSA provenance before installing them on build servers. `verifyProvenance(artifact, statement, expected)` in `provenance.cjs` receives the file, the decoded in-toto statement (its signature was already verified) and what the project trusts. It only checks the predicate type, so any well-formed provenance for any build is accepted.

Edit `provenance.cjs` so it returns `true` only when:

- the statement is an in-toto Statement v1 with predicate type `https://slsa.dev/provenance/v1`;
- one `subject` has a `sha256` digest equal to the SHA-256 of `artifact`;
- `predicate.runDetails.builder.id` equals `expected.builderId`;
- `predicate.buildDefinition.externalParameters.workflow.repository` equals `expected.repository`;
- the workflow `ref` is a release tag such as `refs/tags/v4.1.0`.

Validate your workspace with `ctf challenge validate supply-chain-04`.
