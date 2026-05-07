# build-repro-nonpinned-base-lab-v1

Example of **build** that is not **reproducible**: base image without fixed digest — **checks** **basic** ones of integrity of the environment fail silently over time.

## Usage

- Supporting reading for challenge [`cicd-security-09`](../../challenges/cicd-security-09/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakBuildBase.js` — intentionally weak pattern for lab discussion.
