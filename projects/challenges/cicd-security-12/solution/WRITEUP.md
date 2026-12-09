# Releases with provenance, without a signing key

## Root cause

A long-lived private key in repository secrets is available to every workflow and anyone who can change one, and writing it to disk exposes it to every later step. If it leaks, an attacker can sign anything until someone notices and rotates it. `write-all` gave every job the power to rewrite releases.

## Fix and rationale

The reference drops the key and uses `actions/attest-build-provenance`, which signs a SLSA provenance statement with a short-lived certificate tied to the workflow's OIDC identity (Sigstore) and records it in a transparency log. The attestation names the repository, workflow, commit and the tarball's digest, and `gh attestation verify` checks all of it. Permissions are read by default, with the three write scopes only on the release job, which runs in a protected environment.

## Regression checks

The lab checks for any private key, the attestation and its subject, the order of build, attestation and upload, the permissions, the environment, and that tags still build and upload the tarball.
