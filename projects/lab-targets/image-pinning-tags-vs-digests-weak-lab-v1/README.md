# image-pinning-tags-vs-digests-weak-lab-v1

Weak container image pinning: uses mutable tags instead of immutable digests.

## What is weak
- Images referenced by mutable tags (and.g. `latest`, `v1.2`)
- No digest pinning

## Objective
Replace mutable image tags with immutable digests for reproducible and tamper-resistant deployments.
