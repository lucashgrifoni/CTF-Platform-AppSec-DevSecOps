# Patch the vulnerable dependencies, all the way down

## Root cause

The direct dependency pinned an old `lodash` with two known advisories, one reachable through `_.template`. `minimist` 0.0.8 came in transitively through `mkdirp` 0.5.1, so upgrading only direct dependencies would leave it installed.

## Fix and rationale

The reference moves `lodash` to 4.17.21 (which fixes both advisories), updates `mkdirp` to a version that depends on a fixed `minimist`, and adds an `overrides` entry so every dependent resolves `minimist` 1.2.8. The lockfile matches, so CI installs exactly the patched tree. Triage should still confirm reachability (`npm ls minimist --all`, and whether `_.template` gets user input) to set priority, but here the fix is cheap and safe.

## Regression checks

The lab checks installed and declared lodash, the transitive minimist, the override, consistency between the two files, and that express and the app metadata are unchanged.
