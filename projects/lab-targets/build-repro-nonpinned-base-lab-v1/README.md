# build-repro-nonpinned-base-lab-v1

Example of a **build** that is not **reproducible**: base image without a pinned digest — **basic checks** on environment integrity fail silently over time.

## Usage

- Supporting reading for challenge [`cicd-security-09`](../../challenges/cicd-security-09/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakBuildBase.js` — intentionally weak pattern for lab discussion.
