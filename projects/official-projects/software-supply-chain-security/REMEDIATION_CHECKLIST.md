# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Lockfiles are committed, and CI installs from them without changing them.
- [ ] Internal package names are reserved or scoped, and registries are configured so public names cannot replace them.
- [ ] Install scripts are reviewed or disabled for dependencies that do not need them.
- [ ] New and updated dependencies go through a review that checks maintainers, licence and known advisories.
- [ ] A secret found in history is revoked and rotated first; rewriting history comes after and is not enough alone.
- [ ] Releases ship an SBOM and signed provenance that consumers can verify.
