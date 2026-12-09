# Verify every tarball, fail closed

## Root cause

The check returned `true` when the integrity was missing, so removing the field from a lockfile disabled verification. It used whatever algorithm the string named, so a `sha1` value (collisions are practical since 2017) or `md5` could vouch for altered content. It read only the first value, which allowed an algorithm downgrade.

## Fix and rationale

The reference fails closed: no usable strong value means no install. It parses every value, accepts only `sha512`, `sha384` and `sha256`, picks the strongest algorithm present (as the SRI specification does), and compares digests of equal length with `timingSafeEqual`. Integrity proves the tarball matches what the lockfile recorded. Proving who published it takes registry signatures or provenance (`npm audit signatures`), a separate check.

## Regression checks

The lab checks a missing integrity, a mismatching sha512, matching sha1 and md5 values, two downgrade orders and malformed digests (all refused), then a valid sha512, several sha512 values with one match and an older sha256 (all accepted).
