# Verify every tarball, fail closed

The team's offline mirror downloads package tarballs and checks each one with `verifyTarball(tarball, integrity)` from `integrity.cjs`. The `integrity` string comes from the lockfile, in Subresource Integrity format: one or more `algorithm-base64digest` values separated by spaces.

A review found three ways through the check: a missing integrity is accepted, any algorithm named in the string is trusted (including `sha1` and `md5`), and only the first value is read.

Edit `integrity.cjs` so that:

- a missing, empty or malformed integrity returns `false`;
- only `sha512`, `sha384` and `sha256` count, and when several algorithms appear only the strongest one decides;
- the tarball passes if any value of that strongest algorithm matches.

Valid packages with a `sha512` (or an older `sha256`) still pass.

Validate your workspace with `ctf challenge validate supply-chain-08`.
