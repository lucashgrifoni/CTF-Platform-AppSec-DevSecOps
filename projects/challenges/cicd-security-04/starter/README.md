# Artifact integrity: checksums

Objective: ensure artifact **integrity** in CI/CD with a **checksum** (or digest) generated, published, and **verified** before promotion or deploy.

## Reference code (lab target)

- Related project: `projects/lab-targets/artifact-checksum-not-verified-lab-v1/` (read-only scenario; evidence and hardening continue in this `starter/`).

## Expected evidence

- **Checksum** generation and verification (e.g., SHA-256) with explicit failure on mismatch.
- Blocking gate when the binary's **integrity** does not match the release manifest.
- Provenance traceability in the pipeline.
