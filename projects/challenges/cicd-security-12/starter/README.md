# Releases with provenance, without a signing key

`release.yml` builds `lab-cli.tgz` on every `v*` tag and signs it with a private key stored as the secret `SIGNING_PRIVATE_KEY`, which it writes to `key.pem` on the runner. Every workflow in the repository can read that secret, the whole workflow has `write-all`, and a signature only says that someone with the key signed, not how or from what source the tarball was built.

Edit `release.yml` so that:

- no private key is used: remove the secret, the `key.pem` file and the `.sig` upload;
- after the build and before the upload, `actions/attest-build-provenance` attests `lab-cli.tgz` (keyless signing through the workflow's OIDC identity);
- the workflow default is `contents: read`, and only the release job gets `contents: write`, `id-token: write` and `attestations: write`;
- the release job runs in the `release` environment.

Users then verify with `gh attestation verify lab-cli.tgz --repo <owner>/<repo>`. Keep action references pinned. The lab reads the workflow as YAML.

Validate your workspace with `ctf challenge validate cicd-security-12`.
